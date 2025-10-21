package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"time"

	"monorepo/api/internal/config"
	"monorepo/api/internal/db"
	"monorepo/api/internal/db/migrations"

	"github.com/go-gormigrate/gormigrate/v2"
	"gorm.io/gorm/logger"
)

func main() {
	cfg, err := config.Load("configs/config.yaml")
	if err != nil {
		log.Fatalf("load config: %v", err)
	}

	logLevel := logger.Info
	if cfg.Log.Level == "debug" {
		logLevel = logger.Info // GORM logger is noisy; keep Info
	}

	gormDB, sqlDB, err := db.Open(db.Options{
		Driver:          cfg.DB.Driver,
		DSN:             cfg.DB.DSN,
		MaxOpenConns:    cfg.DB.MaxOpenConns,
		MaxIdleConns:    cfg.DB.MaxIdleConns,
		ConnMaxLifetime: cfg.DB.ConnMaxLifetime,
		LogLevel:        logLevel,
	})
	if err != nil {
		log.Fatalf("db open: %v", err)
	}
	defer sqlDB.Close()

	m := gormigrate.New(gormDB, gormigrate.DefaultOptions, migrations.Migrations())

	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Minute)
	defer cancel()

	action := "up"
	if len(os.Args) > 1 {
		action = os.Args[1]
	}
	switch action {
	case "up":
		if err := m.Migrate(); err != nil {
			log.Fatalf("migrate up failed: %v", err)
		}
		fmt.Println("migrations applied")
	case "down":
		if err := m.RollbackLast(); err != nil {
			log.Fatalf("migrate down failed: %v", err)
		}
		fmt.Println("rolled back last migration")
	case "status":
		// Not directly supported; we can attempt InitSchema or print info
		fmt.Println("status: gormigrate does not support listing by default")
	default:
		fmt.Println("usage: migrate [up|down|status]")
	}

	// use ctx to avoid unused warning
	_ = ctx
}
