package config

import (
	"strings"
	"time"

	"github.com/spf13/viper"
)

// Config holds all configurable knobs for the API service.
type Config struct {
	App struct {
		Name string
		Env  string
		Port int
	} 
	Log struct {
		Level  string // debug, info, warn, error
		Format string // json, console
	}
	DB struct {
		Driver string // sqlite|mysql
		DSN    string
		MaxOpenConns int
		MaxIdleConns int
		ConnMaxLifetime time.Duration
	}
	Redis struct {
		Addr     string
		Password string
		DB       int
	}
	Asynq struct {
		Enabled     bool
		Concurrency int
		// Queues defines queue name to priority mapping
		Queues map[string]int
	}
	RateLimiter struct {
		Enabled bool
		// Rate is a string like "100-M" meaning 100 requests per minute
		Rate   string
		Burst  int
		// Store: memory or redis
		Store  string
	}
	Metrics struct {
		Enabled bool
		Path    string
	}
	CORS struct {
		AllowedOrigins   []string
		AllowedMethods   []string
		AllowedHeaders   []string
		AllowCredentials bool
	}
}

func Load(paths ...string) (*Config, error) {
	v := viper.New()
	v.SetConfigType("yaml")
	v.SetEnvKeyReplacer(strings.NewReplacer(".", "_"))
	v.SetEnvPrefix("APP")
	v.AutomaticEnv()

	// Defaults
	v.SetDefault("app.name", "api")
	v.SetDefault("app.env", "development")
	v.SetDefault("app.port", 8080)

	v.SetDefault("log.level", "info")
	v.SetDefault("log.format", "json")

	v.SetDefault("db.driver", "sqlite")
	v.SetDefault("db.dsn", "file:./data/dev.db?_fk=1&cache=shared&mode=rwc")
	v.SetDefault("db.maxopenconns", 10)
	v.SetDefault("db.maxidleconns", 5)
	v.SetDefault("db.connmaxlifetime", time.Minute*30)

	v.SetDefault("redis.addr", "localhost:6379")
	v.SetDefault("redis.db", 0)
	v.SetDefault("redis.password", "")

	v.SetDefault("asynq.enabled", false)
	v.SetDefault("asynq.concurrency", 5)
	v.SetDefault("asynq.queues", map[string]int{"default": 1})

	v.SetDefault("ratelimiter.enabled", false)
	v.SetDefault("ratelimiter.rate", "100-M")
	v.SetDefault("ratelimiter.burst", 100)
	v.SetDefault("ratelimiter.store", "memory")

	v.SetDefault("metrics.enabled", true)
	v.SetDefault("metrics.path", "/metrics")

	v.SetDefault("cors.allowedorigins", []string{"*"})
	v.SetDefault("cors.allowedmethods", []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"})
	v.SetDefault("cors.allowedheaders", []string{"Authorization", "Content-Type", "X-Request-ID"})
	v.SetDefault("cors.allowcredentials", true)

	// Optional file-based config
	if len(paths) > 0 {
		for _, p := range paths {
			v.SetConfigFile(p)
			_ = v.MergeInConfig() // ignore if not present
		}
	}

	cfg := &Config{}
	if err := v.Unmarshal(cfg); err != nil {
		return nil, err
	}
	return cfg, nil
}
