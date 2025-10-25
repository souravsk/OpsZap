package handlers

import (
    "encoding/json"
    "net/http"
    "strconv"

    "backend/models"

    "github.com/gorilla/mux"
    "gorm.io/gorm"
)

type ConfigHandler struct {
    db *gorm.DB
}

func NewConfigHandler(db *gorm.DB) *ConfigHandler {
    return &ConfigHandler{db: db}
}

func (ch *ConfigHandler) GetConfigs(w http.ResponseWriter, r *http.Request) {
    var configs []models.ServerConfig
    ch.db.Find(&configs)

    // Hide sensitive data
    for i := range configs {
        if configs[i].Password != "" {
            configs[i].Password = "***"
        }
        if configs[i].Token != "" {
            configs[i].Token = "***"
        }
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(configs)
}

func (ch *ConfigHandler) CreateConfig(w http.ResponseWriter, r *http.Request) {
    var config models.ServerConfig
    if err := json.NewDecoder(r.Body).Decode(&config); err != nil {
        http.Error(w, "Invalid request body", http.StatusBadRequest)
        return
    }

    // Basic validation
    if config.Host == "" || config.Port == 0 || config.Username == "" {
        http.Error(w, "Host, Port and Username are required", http.StatusBadRequest)
        return
    }

    if err := ch.db.Create(&config).Error; err != nil {
        http.Error(w, "Failed to create config", http.StatusInternalServerError)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(http.StatusCreated)
    json.NewEncoder(w).Encode(config)
}

func (ch *ConfigHandler) UpdateConfig(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    id, err := strconv.Atoi(vars["id"])
    if err != nil {
        http.Error(w, "Invalid config ID", http.StatusBadRequest)
        return
    }

    var config models.ServerConfig
    if err := ch.db.First(&config, id).Error; err != nil {
        http.Error(w, "Config not found", http.StatusNotFound)
        return
    }

    var updateData models.ServerConfig
    if err := json.NewDecoder(r.Body).Decode(&updateData); err != nil {
        http.Error(w, "Invalid request body", http.StatusBadRequest)
        return
    }

    ch.db.Model(&config).Updates(updateData)

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(config)
}

func (ch *ConfigHandler) DeleteConfig(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    id, err := strconv.Atoi(vars["id"])
    if err != nil {
        http.Error(w, "Invalid config ID", http.StatusBadRequest)
        return
    }

    ch.db.Delete(&models.ServerConfig{}, id)

    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(http.StatusOK)
    json.NewEncoder(w).Encode(map[string]string{
        "message": "Config deleted successfully",
    })
}

func (ch *ConfigHandler) TestConnection(w http.ResponseWriter, r *http.Request) {
    vars := mux.Vars(r)
    id, err := strconv.Atoi(vars["id"])
    if err != nil {
        http.Error(w, "Invalid config ID", http.StatusBadRequest)
        return
    }

    var config models.ServerConfig
    if err := ch.db.First(&config, id).Error; err != nil {
        http.Error(w, "Config not found", http.StatusNotFound)
        return
    }

    // Mock test result - implement actual testing logic
    result := map[string]interface{}{
        "success": true,
        "message": "Connection test passed",
        "type":    config.Type,
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(result)
}
