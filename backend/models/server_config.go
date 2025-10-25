package models

import (
    "time"

    "gorm.io/gorm"
)

type ServerConfig struct {
    ID          uint           `json:"id" gorm:"primaryKey"`
    Name        string         `json:"name" gorm:"not null"`
    Type        string         `json:"type" gorm:"not null"` // postgres, kubernetes, docker
    Host        string         `json:"host" gorm:"not null"`
    Port        int            `json:"port"`
    Username    string         `json:"username"`
    Password    string         `json:"password"`
    Database    string         `json:"database,omitempty"`
    SSLMode     string         `json:"ssl_mode,omitempty"`
    Token       string         `json:"token,omitempty"`
    CertPath    string         `json:"cert_path,omitempty"`
    Namespace   string         `json:"namespace,omitempty"`
    IsActive    bool           `json:"is_active" gorm:"default:true"`
    CreatedAt   time.Time      `json:"created_at"`
    UpdatedAt   time.Time      `json:"updated_at"`
    DeletedAt   gorm.DeletedAt `gorm:"index"`
}
