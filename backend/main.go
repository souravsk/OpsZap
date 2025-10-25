package main

import (
    "log"
    "net/http"

    "backend/config"
    "backend/handlers"
    "backend/middleware"

    "github.com/gorilla/mux"
    "github.com/rs/cors"
)

func main() {
    // Load configuration
    cfg := config.Load()

    // Initialize database
    db := config.InitDatabase()

    // Initialize services
    authHandler := handlers.NewAuthHandler(db, cfg.JWTSecret)
    dashboardHandler := handlers.NewDashboardHandler(db)
    postgresHandler := handlers.NewPostgresHandler(db)
    kubernetesHandler := handlers.NewKubernetesHandler(db)
    dockerHandler := handlers.NewDockerHandler(db)
    monitoringHandler := handlers.NewMonitoringHandler(db)
    configHandler := handlers.NewConfigHandler(db)

    // Setup routes
    r := mux.NewRouter()

    // Public routes
    r.HandleFunc("/health", healthCheck).Methods("GET")
    r.HandleFunc("/api/auth/login", authHandler.Login).Methods("POST")
    r.HandleFunc("/api/auth/register", authHandler.Register).Methods("POST")

    // Protected routes
    api := r.PathPrefix("/api").Subrouter()
    api.Use(middleware.AuthMiddleware(cfg.JWTSecret))

    // Auth routes
    api.HandleFunc("/auth/validate", authHandler.Validate).Methods("GET")
    api.HandleFunc("/auth/users", authHandler.GetUsers).Methods("GET")

    // Dashboard routes
    api.HandleFunc("/dashboard/metrics", dashboardHandler.GetMetrics).Methods("GET")
    api.HandleFunc("/dashboard/health", dashboardHandler.GetHealth).Methods("GET")

    // Config routes (Admin only)
    adminApi := api.PathPrefix("/config").Subrouter()
    adminApi.Use(middleware.AdminMiddleware)
    adminApi.HandleFunc("/servers", configHandler.GetConfigs).Methods("GET")
    adminApi.HandleFunc("/servers", configHandler.CreateConfig).Methods("POST")
    adminApi.HandleFunc("/servers/{id}", configHandler.UpdateConfig).Methods("PUT")
    adminApi.HandleFunc("/servers/{id}", configHandler.DeleteConfig).Methods("DELETE")
    adminApi.HandleFunc("/servers/{id}/test", configHandler.TestConnection).Methods("POST")

    // Postgres routes
    api.HandleFunc("/postgres/{config_id}/databases", postgresHandler.ListDatabasesWithDetails).Methods("GET")
    api.HandleFunc("/postgres/query", postgresHandler.ExecuteQuery).Methods("POST")
    api.HandleFunc("/postgres/{config_id}/{db_name}/export", postgresHandler.ExportDatabase).Methods("GET")

    // Kubernetes routes
    api.HandleFunc("/kubernetes/{config_id}/deployments", kubernetesHandler.GetDeployments).Methods("GET")
    api.HandleFunc("/kubernetes/{config_id}/pods", kubernetesHandler.GetPods).Methods("GET")
    api.HandleFunc("/kubernetes/{config_id}/services", kubernetesHandler.GetServices).Methods("GET")
    api.HandleFunc("/kubernetes/{config_id}/pods/{pod_name}/restart", kubernetesHandler.RestartPod).Methods("POST")

    // Docker routes
    api.HandleFunc("/docker/{config_id}/stacks", dockerHandler.GetStacks).Methods("GET")
    api.HandleFunc("/docker/{config_id}/containers", dockerHandler.GetContainers).Methods("GET")
    api.HandleFunc("/docker/{config_id}/stacks/{stack_name}/start", dockerHandler.StartStack).Methods("POST")
    api.HandleFunc("/docker/{config_id}/stacks/{stack_name}/stop", dockerHandler.StopStack).Methods("POST")

    // Monitoring routes
    api.HandleFunc("/monitoring/{config_id}/deployments", monitoringHandler.GetDeploymentMetrics).Methods("GET")
    api.HandleFunc("/monitoring/servers/{server_id}", monitoringHandler.GetServerMetrics).Methods("GET")

    // Serve static files (frontend)
    r.PathPrefix("/").Handler(http.FileServer(http.Dir("./static/")))

    // CORS
    c := cors.New(cors.Options{
        AllowedOrigins: []string{"*"},
        AllowedMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
        AllowedHeaders: []string{"*"},
    })

    handler := c.Handler(r)

    port := cfg.Port
    if port == "" {
        port = "8080"
    }

    log.Printf("Server starting on port %s", port)
    log.Fatal(http.ListenAndServe(":"+port, handler))
}

func healthCheck(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")
    w.Write([]byte(`{"status": "healthy", "service": "server-app-manager"}`))
}
