package models

import "time"

type ServerMetrics struct {
    ID        uint      `gorm:"primaryKey" json:"id"`
    ServerID  int       `json:"server_id"`
    CPUUsage  float64   `json:"cpu_usage"`
    MemUsage  float64   `json:"mem_usage"`
    DiskUsage float64   `json:"disk_usage"`
    Timestamp time.Time `json:"timestamp"`
}
