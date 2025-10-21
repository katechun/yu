package notifications

import (
	"encoding/json"
	"time"
)

// Notification represents a message sent to a user via WebSocket and stored in history.
// Type examples: achievement_unlocked, voyage_update, system, test
// Payload is arbitrary JSON delivered as-is to clients.
type Notification struct {
	ID        string          `json:"id"`
	UserID    string          `json:"user_id"`
	Type      string          `json:"type"`
	Payload   json.RawMessage `json:"payload"`
	Read      bool            `json:"read"`
	CreatedAt time.Time       `json:"created_at"`
}

// WSMessage is the outer format sent to WebSocket clients.
// event: notification, ping, ack, error
// data: payload specific to event
// rate_limited: optionally set when rate limiting kicked in previously

type WSMessage struct {
	Event       string      `json:"event"`
	Data        interface{} `json:"data,omitempty"`
	RateLimited bool        `json:"rate_limited,omitempty"`
}
