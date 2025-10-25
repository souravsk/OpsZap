package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"strconv"

	"backend/models"

	"github.com/gorilla/mux"
	_ "github.com/lib/pq"
	"gorm.io/gorm"
)

type PostgresHandler struct {
    db *gorm.DB
}

func NewPostgresHandler(db *gorm.DB) *PostgresHandler {
    return &PostgresHandler{db: db}
}

func (ph *PostgresHandler) connectToPostgres(config models.ServerConfig) (*sql.DB, error) {
    dbname := config.Database
    if dbname == "" {
        dbname = "postgres"
    }
    psqlInfo := fmt.Sprintf("host=%s port=%d user=%s password=%s dbname=%s sslmode=%s",
        config.Host, config.Port, config.Username, config.Password, dbname, config.SSLMode)

    db, err := sql.Open("postgres", psqlInfo)
    if err != nil {
        return nil, err
    }

    if err := db.Ping(); err != nil {
        return nil, err
    }

    return db, nil
}

func (ph *PostgresHandler) ListDatabasesWithDetails(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    configID, err := strconv.Atoi(vars["config_id"])
    if err != nil {
        http.Error(w, "Invalid config ID", http.StatusBadRequest)
        return
    }

    var config models.ServerConfig
    if err := ph.db.First(&config, configID).Error; err != nil {
        http.Error(w, "Config not found", http.StatusNotFound)
        return
    }

    db, err := ph.connectToPostgres(config)
    if err != nil {
        http.Error(w, "Failed to connect to database", http.StatusInternalServerError)
        return
    }
    defer db.Close()

    rows, err := db.Query(`SELECT datname FROM pg_database WHERE datistemplate = false`)
    if err != nil {
        http.Error(w, "Failed to list databases", http.StatusInternalServerError)
        return
    }
    defer rows.Close()

    var databases []models.DatabaseInfo

    for rows.Next() {
        var dbName string
        if err := rows.Scan(&dbName); err != nil {
            continue
        }

        // Clone the config and set the database
        dbCopy := config
        dbCopy.Database = dbName

        dbConn, err := ph.connectToPostgres(dbCopy)
        if err != nil {
            continue
        }

        var size string
        dbConn.QueryRow(`SELECT pg_size_pretty(pg_database_size($1))`, dbName).Scan(&size)
        if err != nil {
            dbConn.Close()
            continue
        }

        var tableCount int
        dbConn.QueryRow(`SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public'`).Scan(&tableCount)
        if err != nil {
            dbConn.Close()
            continue
        }

        var connectionCount int
        dbConn.QueryRow(`SELECT COUNT(*) FROM pg_stat_activity WHERE datname = $1`, dbName).Scan(&connectionCount)
        if err != nil {
            dbConn.Close()
            continue
        }
        
        databases = append(databases, models.DatabaseInfo{
            Name:            dbName,
            Size:            size,
            TableCount:      tableCount,
            ConnectionCount: connectionCount,
        })

        dbConn.Close()
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(databases)
}

func (ph *PostgresHandler) ExecuteQuery(w http.ResponseWriter, r *http.Request) {
    var req models.QueryRequest
    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        http.Error(w, "Invalid request body", http.StatusBadRequest)
        return
    }

    var config models.ServerConfig
    if err := ph.db.First(&config, req.ConfigID).Error; err != nil {
        http.Error(w, "Config not found", http.StatusNotFound)
        return
    }

    config.Database = req.Database

    db, err := ph.connectToPostgres(config)
    if err != nil {
        result := models.QueryResult{Error: "Failed to connect to database"}
        w.Header().Set("Content-Type", "application/json")
        json.NewEncoder(w).Encode(result)
        return
    }
    defer db.Close()

    rows, err := db.Query(req.Query)
    if err != nil {
        result := models.QueryResult{Error: err.Error()}
        w.Header().Set("Content-Type", "application/json")
        json.NewEncoder(w).Encode(result)
        return
    }
    defer rows.Close()

    columns, err := rows.Columns()
    if err != nil {
        result := models.QueryResult{Error: err.Error()}
        w.Header().Set("Content-Type", "application/json")
        json.NewEncoder(w).Encode(result)
        return
    }

    var data [][]interface{}
    for rows.Next() {
        values := make([]interface{}, len(columns))
        valuePtrs := make([]interface{}, len(columns))
        for i := range values {
            valuePtrs[i] = &values[i]
        }

        if err := rows.Scan(valuePtrs...); err != nil {
            continue
        }

        for i, v := range values {
            if b, ok := v.([]byte); ok {
                values[i] = string(b)
            }
        }

        data = append(data, values)
    }

    result := models.QueryResult{
        Columns: columns,
        Rows:    data,
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(result)
}

// func (ph *PostgresHandler) ExportDatabase(w http.ResponseWriter, r *http.Request) {
//     vars := mux.Vars(r)
//     configID, err := strconv.Atoi(vars["config_id"])
//     if err != nil {
//         http.Error(w, "Invalid config ID", http.StatusBadRequest)
//         return
//     }
//     dbName := vars["db_name"]

//     var config models.ServerConfig
//     if err := ph.db.First(&config, configID).Error; err != nil {
//         http.Error(w, "Config not found", http.StatusNotFound)
//         return
//     }

//     // Prepare pg_dump command
//     args := []string{
//         "-h", config.Host,
//         "-p", strconv.Itoa(config.Port),
//         "-U", config.Username,
//         "-d", dbName,
//         "-F", "p", // plain text format
//     }
//     fmt.Printf("Executing pg_dump with args: %v\n", args) // Log the command args
//     cmd := exec.Command("pg_dump", args...)

//     // Set password env variable if necessary
//     cmd.Env = append(os.Environ(), "PGPASSWORD="+config.Password)

//     w.Header().Set("Content-Type", "application/sql")
//     w.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="%s_dump.sql"`, dbName))

//     stdout, err := cmd.StdoutPipe()
//     if err != nil {
//         http.Error(w, "Failed to start dump", http.StatusInternalServerError)
//         return
//     }

//     if err := cmd.Start(); err != nil {
//         fmt.Printf("Failed to start pg_dump command: %v\n", err)
//         http.Error(w, "Failed to start dump", http.StatusInternalServerError)
//         return
//     }

//     // Stream pg_dump output to response
//     if _, err := io.Copy(w, stdout); err != nil {
//         // Log the error but don't return an HTTP error since headers might already be sent.
//         fmt.Printf("Error streaming pg_dump output: %v\n", err)
//     }

//     if err := cmd.Wait(); err != nil {
//         // Log the error from pg_dump itself
//         fmt.Printf("pg_dump command finished with error: %v\n", err)
//         // Since headers might have been sent, we can't send a new HTTP error. 
//         // The client will likely see a broken stream.
//     } else {
//         fmt.Println("pg_dump command completed successfully.")
//     }
// }

func (ph *PostgresHandler) ExportDatabase(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    configID, err := strconv.Atoi(vars["config_id"])
    if err != nil {
        http.Error(w, "Invalid config ID", http.StatusBadRequest)
        return
    }
    dbName := vars["db_name"]

    var config models.ServerConfig
    if err := ph.db.First(&config, configID).Error; err != nil {
        http.Error(w, "Config not found", http.StatusNotFound)
        return
    }

    // Prepare pg_dump command
    args := []string{
        "-h", config.Host,
        "-p", strconv.Itoa(config.Port),
        "-U", config.Username,
        "-d", dbName,
        "-F", "p", // plain text format
    }
    fmt.Printf("Executing pg_dump with args: %v\n", args)

    cmd := exec.Command("pg_dump", args...)
    cmd.Env = append(os.Environ(), "PGPASSWORD="+config.Password)

    // Capture stdout (SQL dump) and stderr (errors)
    stdout, err := cmd.StdoutPipe()
    if err != nil {
        http.Error(w, "Failed to capture stdout", http.StatusInternalServerError)
        return
    }

    stderr, err := cmd.StderrPipe()
    if err != nil {
        http.Error(w, "Failed to capture stderr", http.StatusInternalServerError)
        return
    }

    if err := cmd.Start(); err != nil {
        fmt.Printf("Failed to start pg_dump command: %v\n", err)
        http.Error(w, "Failed to start dump", http.StatusInternalServerError)
        return
    }

    // Log stderr in a separate goroutine (so it doesn’t block streaming)
    go func() {
        slurp, _ := io.ReadAll(stderr)
        if len(slurp) > 0 {
            fmt.Printf("pg_dump stderr: %s\n", slurp)
        }
    }()

    // Set headers so client downloads the SQL file
    w.Header().Set("Content-Type", "application/sql")
    w.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="%s_dump.sql"`, dbName))

    // Stream stdout (the SQL dump) to the HTTP response
    if _, err := io.Copy(w, stdout); err != nil {
        fmt.Printf("Error streaming pg_dump output: %v\n", err)
    }

    // Wait for pg_dump to finish
    if err := cmd.Wait(); err != nil {
        fmt.Printf("pg_dump command finished with error: %v\n", err)
    } else {
        fmt.Println("pg_dump command completed successfully.")
    }
}
