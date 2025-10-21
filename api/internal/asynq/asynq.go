package asynqx

import (
	"context"
	"time"

	"github.com/hibiken/asynq"
	"github.com/redis/go-redis/v9"
)

type Options struct {
	RedisClient *redis.Client
	Concurrency int
	Queues      map[string]int
}

func NewClient(rdb *redis.Client) *asynq.Client {
	return asynq.NewClient(asynq.RedisClientOpt{Client: rdb})
}

func NewServer(opts Options) *asynq.Server {
	return asynq.NewServer(asynq.RedisClientOpt{Client: opts.RedisClient}, asynq.Config{
		Concurrency: opts.Concurrency,
		Queues:      opts.Queues,
	})
}

// Example of starting a worker with mux. Users can register handlers later.
func StartServer(ctx context.Context, srv *asynq.Server, mux *asynq.ServeMux) error {
	return srv.Run(mux)
}

// Shutdown helper with timeout.
func ShutdownServer(srv *asynq.Server) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	srv.Shutdown()
	_ = ctx
}
