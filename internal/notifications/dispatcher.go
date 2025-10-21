package notifications

import (
	"context"
	"encoding/json"
	"log"

	"github.com/hibiken/asynq"
	"github.com/redis/go-redis/v9"

	"github.com/engine/notifications/internal/ws"
)

const TaskTypeSendNotification = "notification:send"

// Dispatcher integrates in-process delivery with optional Redis Pub/Sub and Asynq queueing.
type Dispatcher struct {
	hub         *ws.Hub
	store       *Store
	redisClient *redis.Client
	asynqClient *asynq.Client
}

func NewDispatcher(h *ws.Hub, s *Store, rc *redis.Client, ac *asynq.Client) *Dispatcher {
	return &Dispatcher{hub: h, store: s, redisClient: rc, asynqClient: ac}
}

// Publish sends the notification using the available transports.
// If redis is configured, we publish only to Redis and rely on a subscriber to fan out locally to avoid duplicates across instances.
// If redis is not configured, we deliver directly to the hub.
func (d *Dispatcher) Publish(ctx context.Context, n Notification) error {
	// Persist before dispatching to avoid losing history
	d.store.Add(n)
	if d.redisClient != nil {
		b, _ := json.Marshal(n)
		return d.redisClient.Publish(ctx, "notifications", b).Err()
	}
	// fallback: directly push
	d.hub.SendToUser(n)
	return nil
}

// StartRedisSubscriber subscribes to notifications channel and fans out to local hub.
func (d *Dispatcher) StartRedisSubscriber(ctx context.Context) func() {
	if d.redisClient == nil {
		return func() {}
	}
	pubsub := d.redisClient.Subscribe(ctx, "notifications")
	ch := pubsub.Channel()
	stopped := make(chan struct{})
	go func() {
		defer close(stopped)
		for {
			select {
			case msg, ok := <-ch:
				if !ok {
					return
				}
				var n Notification
				if err := json.Unmarshal([]byte(msg.Payload), &n); err != nil {
					log.Printf("redis subscriber: failed to unmarshal: %v", err)
					continue
				}
				// We already persisted when published, but in case notification came from elsewhere, ensure it's in the store
				if d.store != nil {
					d.store.Add(n)
				}
				d.hub.SendToUser(n)
			case <-ctx.Done():
				_ = pubsub.Close()
				return
			}
		}
	}()
	return func() {
		_ = pubsub.Close()
	}
}

// Enqueue enqueues a notification job to Asynq for background processing.
func (d *Dispatcher) Enqueue(ctx context.Context, n Notification) error {
	if d.asynqClient == nil {
		// Fallback to immediate publish
		return d.Publish(ctx, n)
	}
	b, _ := json.Marshal(n)
	t := asynq.NewTask(TaskTypeSendNotification, b)
	_, err := d.asynqClient.EnqueueContext(ctx, t)
	return err
}

// StartAsynqServer starts an Asynq server to process send notification tasks.
func (d *Dispatcher) StartAsynqServer(redisOpt asynq.RedisClientOpt) *asynq.Server {
	mux := asynq.NewServeMux()
	mux.HandleFunc(TaskTypeSendNotification, func(ctx context.Context, task *asynq.Task) error {
		var n Notification
		if err := json.Unmarshal(task.Payload(), &n); err != nil {
			return err
		}
		// persist and deliver
		if d.store != nil {
			d.store.Add(n)
		}
		d.hub.SendToUser(n)
		return nil
	})
	server := asynq.NewServer(redisOpt, asynq.Config{})
	go func() {
		if err := server.Run(mux); err != nil {
			log.Printf("asynq server stopped: %v", err)
		}
	}()
	return server
}
