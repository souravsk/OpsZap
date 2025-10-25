package handlers

import (
    "encoding/json"
    "net/http"

    "backend/models"

    "gorm.io/gorm"
)

type DashboardHandler struct {
    db *gorm.DB
}

func NewDashboardHandler(db *gorm.DB) *DashboardHandler {
    return &DashboardHandler{db: db}
}

func (dh *DashboardHandler) GetMetrics(w http.ResponseWriter, r *http.Request) {
    var serverCount int64
    dh.db.Model(&models.ServerConfig{}).Where("is_active = ?", true).Count(&serverCount)

    metrics := map[string]interface{}{
        "server_count": serverCount,
        "cpu_usage":    75.5, // Mock data
        "memory_usage": 68.2,
        "disk_usage":   45.8,
        "uptime":       "15 days",
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(metrics)
}

func (dh *DashboardHandler) GetHealth(w http.ResponseWriter, r *http.Request) {
    health := map[string]interface{}{
        "kubernetes": map[string]interface{}{
            "status": "healthy",
            "pods":   12,
            "deployments": 5,
        },
        "docker": map[string]interface{}{
            "status": "healthy",
            "containers": 8,
            "stacks": 3,
        },
        "postgres": map[string]interface{}{
            "status": "healthy",
            "databases": 4,
            "connections": 15,
        },
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(health)
}
