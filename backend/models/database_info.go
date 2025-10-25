package models

// Represents metadata of a PostgreSQL database
type DatabaseInfo struct {
    Name            string `json:"name"`
    Size            string `json:"size"`
    TableCount      int    `json:"table_count"`
    ConnectionCount int    `json:"connection_count"`
}

// Used for executing custom queries
type QueryRequest struct {
    ConfigID int    `json:"config_id"`
    Database string `json:"database"`
    Query    string `json:"query"`
}

// QueryResult holds the output of a query
type QueryResult struct {
    Columns []string        `json:"columns"`
    Rows    [][]interface{} `json:"rows"`
    Error   string          `json:"error,omitempty"`
}
