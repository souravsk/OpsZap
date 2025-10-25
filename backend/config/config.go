package config

import (
    "log"
    "os"
    "time"

    "backend/models"

    "gorm.io/driver/postgres"
    "gorm.io/gorm"
)

type Config struct {
    DatabaseURL string
    JWTSecret   string
    Port        string
}

func Load() *Config {
    return &Config{
        DatabaseURL: getEnv("DATABASE_URL", "postgres://postgres:password@localhost:5432/server_manager?sslmode=disable"),
        JWTSecret:   getEnv("JWT_SECRET", "your-secret-key-change-in-production"),
        Port:        getEnv("PORT", "8080"),
    }
}

func getEnv(key, defaultValue string) string {
    if value := os.Getenv(key); value != "" {
        return value
    }
    return defaultValue
}

func InitDatabase() *gorm.DB {
    cfg := Load()

    var db *gorm.DB
    var err error

    for i := 0; i < 10; i++ {
        db, err = gorm.Open(postgres.Open(cfg.DatabaseURL), &gorm.Config{})
        if err == nil {
            if i > 0 {
                log.Printf("Connected to database after %d retries", i)
            }
            break
        }
        if i == 0 {
            log.Println("Database not ready, starting retries")
        }
        time.Sleep(2 * time.Second)
    }

    if err != nil {
        log.Fatal("Failed to connect to database after retries:", err)
    }

    if err := db.AutoMigrate(
        &models.User{},
        &models.ServerConfig{},
        &models.ServerMetrics{},
    ); err != nil {
        log.Fatal("Failed to run migrations:", err)
    }

    createDefaultAdmin(db)
    return db
}



func createDefaultAdmin(db *gorm.DB) {
    var adminUser models.User
    result := db.Where("email = ?", "admin@admin.com").First(&adminUser)
    if result.Error == gorm.ErrRecordNotFound {
        admin := models.User{
            Email: "admin@admin.com",
            Name:  "Admin User",
            Role:  "admin",
        }
        admin.SetPassword("admin123")
        db.Create(&admin)
        log.Println("Default admin user created: admin@admin.com / admin123")
    }
}
