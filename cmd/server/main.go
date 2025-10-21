package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/hibiken/asynq"
	"github.com/redis/go-redis/v9"

	notif "github.com/engine/notifications/internal/notifications"
	"github.com/engine/notifications/internal/server"
	"github.com/engine/notifications/internal/ws"
)

func main() {
	port := getenv("PORT", "8080")
	redisAddr := os.Getenv("REDIS_ADDR")
	asynqAddr := os.Getenv("ASYNQ_ADDR")

	hub := ws.NewHub()
	store := notif.NewStore()

	var redisClient *redis.Client
	var asynqClient *asynq.Client
	if redisAddr != "" {
		redisClient = redis.NewClient(&redis.Options{Addr: redisAddr})
	}
	if asynqAddr != "" {
		asynqClient = asynq.NewClient(asynq.RedisClientOpt{Addr: asynqAddr})
	}

	dispatcher := notif.NewDispatcher(hub, store, redisClient, asynqClient)

	// start hub
	go hub.Run()

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	if redisClient != nil {
		stop := dispatcher.StartRedisSubscriber(ctx)
		defer stop()
	}
	if asynqAddr != "" {
		server := dispatcher.StartAsynqServer(asynq.RedisClientOpt{Addr: asynqAddr})
		defer server.Shutdown()
	}

	// http server
	mux := http.NewServeMux()
	api := server.New(hub, store, notif.NewService(store, dispatcher), dispatcher, redisClient)
	api.Routes(mux)

	httpServer := &http.Server{
		Addr:         ":" + port,
		Handler:      mux,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	go func() {
		log.Printf("server listening on :%s", port)
		if err := httpServer.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server failed: %v", err)
		}
	}()

	// Graceful shutdown on SIGINT/SIGTERM
	sigch := make(chan os.Signal, 1)
	signal.Notify(sigch, os.Interrupt, syscall.SIGTERM)
	<-sigch
	log.Println("shutting down...")
	shutdownCtx, cancel2 := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel2()
	_ = httpServer.Shutdown(shutdownCtx)
	_ = api.Shutdown(shutdownCtx)
}

func getenv(k, def string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return def
}
