package services

import (
    "log"
    "time"

    "backend/models"

    "github.com/shirou/gopsutil/v3/cpu"
    "github.com/shirou/gopsutil/v3/disk"
    "github.com/shirou/gopsutil/v3/mem"
    "gorm.io/gorm"
)

type MetricsService struct {
    db *gorm.DB
}

func NewMetricsService(db *gorm.DB) *MetricsService {
    return &MetricsService{db: db}
}

func (ms *MetricsService) CollectSystemMetrics() {
    // Get CPU usage
    cpuPercent, err := cpu.Percent(time.Second, false)
    if err != nil {
        log.Printf("Error getting CPU usage: %v", err)
        return
    }

    // Get memory usage
    memStat, err := mem.VirtualMemory()
    if err != nil {
        log.Printf("Error getting memory usage: %v", err)
        return
    }

    // Get disk usage
    diskStat, err := disk.Usage("/")
    if err != nil {
        log.Printf("Error getting disk usage: %v", err)
        return
    }

    // Save metrics to database
    metrics := models.ServerMetrics{
        ServerID:  1, // Default server ID
        CPUUsage:  cpuPercent[0],
        MemUsage:  memStat.UsedPercent,
        DiskUsage: diskStat.UsedPercent,
        Timestamp: time.Now(),
    }

    if err := ms.db.Create(&metrics).Error; err != nil {
        log.Printf("Error saving metrics: %v", err)
    }
}

func (ms *MetricsService) StartMetricsCollection() {
    ticker := time.NewTicker(30 * time.Second)
    go func() {
        for range ticker.C {
            ms.CollectSystemMetrics()
        }
    }()
}
