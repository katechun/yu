package notifications

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/google/uuid"
)

// Service coordinates notification creation and delivery.
type Service struct {
	Store      *Store
	Dispatcher *Dispatcher
}

func NewService(store *Store, dispatcher *Dispatcher) *Service {
	return &Service{Store: store, Dispatcher: dispatcher}
}

func (s *Service) NewNotification(userID, typ string, payload interface{}) Notification {
	b, _ := json.Marshal(payload)
	return Notification{
		ID:        uuid.New().String(),
		UserID:    userID,
		Type:      typ,
		Payload:   b,
		Read:      false,
		CreatedAt: time.Now(),
	}
}

// Send publishes the notification (persisting to history as part of Dispatcher's behavior)
func (s *Service) Send(ctx context.Context, n Notification) error {
	return s.Dispatcher.Publish(ctx, n)
}

// Enqueue queues the notification through Asynq if configured, else falls back to immediate send.
func (s *Service) Enqueue(ctx context.Context, n Notification) error {
	return s.Dispatcher.Enqueue(ctx, n)
}

// Convenience helpers for well-known events
func (s *Service) AchievementUnlocked(ctx context.Context, userID string, name string) error {
	n := s.NewNotification(userID, "achievement_unlocked", map[string]any{
		"name": name,
		"msg":  fmt.Sprintf("Achievement unlocked: %s", name),
	})
	return s.Send(ctx, n)
}

func (s *Service) VoyageUpdate(ctx context.Context, userID string, status string) error {
	n := s.NewNotification(userID, "voyage_update", map[string]any{
		"status": status,
		"msg":    fmt.Sprintf("Voyage status: %s", status),
	})
	return s.Send(ctx, n)
}

func (s *Service) TestNotification(ctx context.Context, userID string, message string) error {
	n := s.NewNotification(userID, "test", map[string]any{
		"msg": message,
	})
	return s.Send(ctx, n)
}
