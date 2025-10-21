package main

import (
	"context"
	"fmt"
	"log"

	asynqx "monorepo/api/internal/asynq"
	"monorepo/api/internal/config"
	"monorepo/api/internal/db"
	applogger "monorepo/api/internal/logger"
	redisx "monorepo/api/internal/redis"
	"monorepo/api/internal/server"
	"monorepo/api/internal/middleware"

	"github.com/redis/go-redis/v9"
	"go.uber.org/zap"
	gormlogger "gorm.io/gorm/logger"
)

func main() {
	cfg, err := config.Load("configs/config.yaml")
	if err != nil {
		log.Fatalf("load config: %v", err)
	}

	lg, err := applogger.New(cfg.Log.Level, cfg.Log.Format)
	if err != nil {
		log.Fatalf("logger: %v", err)
	}
	defer lg.Sync() // flush
	lg = lg.With(zap.String("env", cfg.App.Env))

	// DB
	gormLogLevel := toGormLogLevel(cfg.Log.Level)
	gormDB, sqlDB, err := db.Open(db.Options{
		Driver:          cfg.DB.Driver,
		DSN:             cfg.DB.DSN,
		MaxOpenConns:    cfg.DB.MaxOpenConns,
		MaxIdleConns:    cfg.DB.MaxIdleConns,
		ConnMaxLifetime: cfg.DB.ConnMaxLifetime,
		LogLevel:        gormLogLevel,
	})
	if err != nil {
		lg.Fatal("db open", zap.Error(err))
	}
	defer sqlDB.Close()
	_ = gormDB // not yet used, but wired

	// Redis
	var rdb *redis.Client
	if cfg.Redis.Addr != "" {
		rdb = redisx.New(redisx.Options{Addr: cfg.Redis.Addr, Password: cfg.Redis.Password, DB: cfg.Redis.DB})
		if err := redisx.Ping(context.Background(), rdb); err != nil {
			lg.Warn("redis ping failed", zap.Error(err))
		}
	}

	// Asynq scaffolding
	if cfg.Asynq.Enabled && rdb != nil {
		client := asynqx.NewClient(rdb)
		defer client.Close()
		// server scaffolding is prepared but not started by default
	}

	eng := server.NewEngine(server.Options{
		Logger: lg,
		CORS: serverCORS(cfg),
		RateConfig: rateLimiterOpts(cfg, rdb),
		MetricsPath: cfg.Metrics.Path,
	})

	addr := fmt.Sprintf(":%d", cfg.App.Port)
	lg.Info("starting api", zap.String("addr", addr))
	if err := eng.Run(addr); err != nil {
		lg.Fatal("server run", zap.Error(err))
	}
}

func toGormLogLevel(level string) gormlogger.LogLevel {
	switch level {
	case "debug":
		return gormlogger.Info
	case "warn":
		return gormlogger.Warn
	case "error":
		return gormlogger.Error
	default:
		return gormlogger.Silent
	}
}

func serverCORS(cfg *config.Config) middleware.CORSConfig {
	return middleware.CORSConfig{
		AllowedOrigins:   cfg.CORS.AllowedOrigins,
		AllowedMethods:   cfg.CORS.AllowedMethods,
		AllowedHeaders:   cfg.CORS.AllowedHeaders,
		AllowCredentials: cfg.CORS.AllowCredentials,
	}
}

func rateLimiterOpts(cfg *config.Config, rdb *redis.Client) middleware.RateLimiterOptions {
	return middleware.RateLimiterOptions{
		Enabled: cfg.RateLimiter.Enabled,
		Rate:    cfg.RateLimiter.Rate,
		Burst:   cfg.RateLimiter.Burst,
		Store:   cfg.RateLimiter.Store,
		RedisClient: rdb,
	}
}
