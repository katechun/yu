package server

import (
	"net/http"
	"time"

	httpx "monorepo/api/internal/http"
	"monorepo/api/internal/middleware"

	"github.com/gin-contrib/requestid"
	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"go.uber.org/zap"
)

type Options struct {
	Logger     *zap.Logger
	CORS       middleware.CORSConfig
	RateConfig middleware.RateLimiterOptions
	MetricsPath string
}

func NewEngine(opts Options) *gin.Engine {
	g := gin.New()

	// Middleware
	g.Use(middleware.RequestID())
	g.Use(middleware.CORS(opts.CORS))
	g.Use(middleware.Logging(opts.Logger))
	g.Use(middleware.Recovery(opts.Logger))
	g.Use(middleware.ValidationErrorFormatter())
	if rl, err := middleware.RateLimiter(opts.RateConfig); err == nil && rl != nil {
		g.Use(rl)
	}

	// Healthz
	g.GET("/healthz", func(c *gin.Context) {
		// Provide basic status info
		payload := gin.H{
			"status":  "ok",
			"time":    time.Now().UTC(),
			"requestId": requestid.Get(c),
		}
		httpx.OK(c, payload)
	})

	// Metrics
	if opts.MetricsPath != "" {
		g.GET(opts.MetricsPath, gin.WrapH(promhttp.Handler()))
	} else {
		g.GET("/metrics", gin.WrapH(promhttp.Handler()))
	}

	// Base route
	g.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	return g
}
