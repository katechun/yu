package middleware

import (
	"strings"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-contrib/requestid"
	ginzap "github.com/gin-contrib/zap"
	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"github.com/redis/go-redis/v9"
	limiter "github.com/ulule/limiter/v3"
	limiterGin "github.com/ulule/limiter/v3/drivers/middleware/gin"
	memoryStore "github.com/ulule/limiter/v3/drivers/store/memory"
	redisStore "github.com/ulule/limiter/v3/drivers/store/redis"
	"go.uber.org/zap"
)

type CORSConfig struct {
	AllowedOrigins   []string
	AllowedMethods   []string
	AllowedHeaders   []string
	AllowCredentials bool
}

func CORS(cfg CORSConfig) gin.HandlerFunc {
	c := cors.Config{
		AllowOrigins:     cfg.AllowedOrigins,
		AllowMethods:     cfg.AllowedMethods,
		AllowHeaders:     cfg.AllowedHeaders,
		AllowCredentials: cfg.AllowCredentials,
	}
	// If wildcard is used, let gin-contrib set AllowAllOrigins
	for _, o := range cfg.AllowedOrigins {
		if o == "*" {
			c.AllowAllOrigins = true
			break
		}
	}
	return cors.New(c)
}

func RequestID() gin.HandlerFunc {
	return requestid.New()
}

func Logging(logger *zap.Logger) gin.HandlerFunc {
	return ginzap.Ginzap(logger, time.RFC3339, true)
}

func Recovery(logger *zap.Logger) gin.HandlerFunc {
	return ginzap.RecoveryWithZap(logger, true)
}

// ValidationErrorFormatter sends consistent validation errors when binding fails.
func ValidationErrorFormatter() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Next()
		if len(c.Errors) == 0 {
			return
		}
		for _, e := range c.Errors {
			// Only handle validator errors here, others are handled elsewhere
			if errs, ok := e.Err.(validator.ValidationErrors); ok {
				fields := map[string]string{}
				for _, fe := range errs {
					path := fe.Field()
					// For nested structs, use JSON path
					if jsonTag := fe.StructField(); jsonTag != "" {
						path = jsonTag
					}
					fields[path] = fe.Tag()
				}
				// We don't write here because handler may have already written.
				if !c.IsAborted() {
					c.AbortWithStatusJSON(400, gin.H{
						"status": "error",
						"error": gin.H{
							"code":    "VALIDATION_ERROR",
							"message": "validation failed",
							"details": fields,
						},
					})
				}
				return
			}
		}
	}
}

type RateLimiterOptions struct {
	Enabled bool
	Rate    string // e.g. "100-M"
	Burst   int
	Store   string // memory or redis
	RedisClient *redis.Client
}

func RateLimiter(opts RateLimiterOptions) (gin.HandlerFunc, error) {
	if !opts.Enabled {
		return func(c *gin.Context) { c.Next() }, nil
	}
	// Parse rate
	r, err := limiter.NewRateFromFormatted(opts.Rate)
	if err != nil {
		return nil, err
	}
	var store limiter.Store
	if strings.ToLower(opts.Store) == "redis" && opts.RedisClient != nil {
		store, err = redisStore.NewStoreWithOptions(opts.RedisClient, limiter.StoreOptions{Prefix: "rate_limiter"})
		if err != nil {
			return nil, err
		}
	} else {
		store = memoryStore.NewStore()
	}
	instance := limiter.New(store, r)
	mw := limiterGin.NewMiddleware(instance)
	return mw, nil
}
