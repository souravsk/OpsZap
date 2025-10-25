package handlers

import (
    "encoding/json"
    "net/http"
    "strconv"

    "backend/models"

    "github.com/gorilla/mux"
    "gorm.io/gorm"
)

// DockerHandler manages Docker-related endpoints
type DockerHandler struct {
    db *gorm.DB
}

// NewDockerHandler initializes a new DockerHandler
func NewDockerHandler(db *gorm.DB) *DockerHandler {
    return &DockerHandler{db: db}
}

// GetStacks returns the list of Docker stacks for the given server config
func (dh *DockerHandler) GetStacks(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    configID, err := strconv.Atoi(vars["config_id"])
    if err != nil {
        http.Error(w, "Invalid config ID", http.StatusBadRequest)
        return
    }

    // Use configID to fetch configuration from DB
    var config models.ServerConfig
    if err := dh.db.First(&config, configID).Error; err != nil {
        http.Error(w, "Config not found", http.StatusNotFound)
        return
    }

    // TODO: Use config information to connect to Docker API and get actual stacks
    // Currently returns mock data for demonstration
    stacks := []map[string]interface{}{
        {
            "name":       "webapp-stack",
            "status":     "running",
            "services":   3,
            "containers": 5,
        },
        {
            "name":       "db-stack",
            "status":     "stopped",
            "services":   2,
            "containers": 2,
        },
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(stacks)
}

// GetContainers returns list of containers related to a Docker configuration
func (dh *DockerHandler) GetContainers(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    configID, err := strconv.Atoi(vars["config_id"])
    if err != nil {
        http.Error(w, "Invalid config ID", http.StatusBadRequest)
        return
    }

    // Use configID to fetch configuration from DB
    var config models.ServerConfig
    if err := dh.db.First(&config, configID).Error; err != nil {
        http.Error(w, "Config not found", http.StatusNotFound)
        return
    }

    // TODO: Use Docker client with config to get real container list
    // For now, return mock container data
    containers := []map[string]interface{}{
        {
            "id":     "abc123",
            "name":   "webapp_web_1",
            "image":  "nginx:latest",
            "status": "running",
        },
        {
            "id":     "def456",
            "name":   "webapp_db_1",
            "image":  "postgres:13",
            "status": "running",
        },
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(containers)
}

// StartStack starts a Docker stack identified by stack_name for the given config
func (dh *DockerHandler) StartStack(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    stackName := vars["stack_name"]
    configIDStr := vars["config_id"]

    configID, err := strconv.Atoi(configIDStr)
    if err != nil {
        http.Error(w, "Invalid config ID", http.StatusBadRequest)
        return
    }

    // Use configID to fetch configuration from DB
    var config models.ServerConfig
    if err := dh.db.First(&config, configID).Error; err != nil {
        http.Error(w, "Config not found", http.StatusNotFound)
        return
    }

    // TODO: Use Docker API to start the specified stack

    result := map[string]interface{}{
        "success": true,
        "message": "Stack " + stackName + " started successfully",
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(result)
}

// StopStack stops a Docker stack identified by stack_name for the given config
func (dh *DockerHandler) StopStack(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    stackName := vars["stack_name"]
    configIDStr := vars["config_id"]

    configID, err := strconv.Atoi(configIDStr)
    if err != nil {
        http.Error(w, "Invalid config ID", http.StatusBadRequest)
        return
    }

    // Use configID to fetch configuration from DB
    var config models.ServerConfig
    if err := dh.db.First(&config, configID).Error; err != nil {
        http.Error(w, "Config not found", http.StatusNotFound)
        return
    }

    // TODO: Use Docker API to stop the specified stack

    result := map[string]interface{}{
        "success": true,
        "message": "Stack " + stackName + " stopped successfully",
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(result)
}
