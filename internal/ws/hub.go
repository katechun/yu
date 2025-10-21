package ws

import (
	"encoding/json"
	"sync"

	notif "github.com/engine/notifications/internal/notifications"
)

// Hub maintains the set of active clients and broadcasts notifications to
// connections scoped by user.
type Hub struct {
	// Registered clients keyed by userID.
	mu       sync.RWMutex
	clients  map[string]map[*Client]struct{}

	register   chan *Client
	unregister chan *Client

	// queue notifications to be sent to user connections
	sendToUser chan notif.Notification
}

func NewHub() *Hub {
	return &Hub{
		clients:    make(map[string]map[*Client]struct{}),
		register:   make(chan *Client),
		unregister: make(chan *Client),
		sendToUser:  make(chan notif.Notification, 1024),
	}
}

func (h *Hub) Run() {
	for {
		select {
		case c := <-h.register:
			h.mu.Lock()
			set := h.clients[c.userID]
			if set == nil {
				set = make(map[*Client]struct{})
				h.clients[c.userID] = set
			}
			set[c] = struct{}{}
			h.mu.Unlock()
		case c := <-h.unregister:
			h.mu.Lock()
			if set, ok := h.clients[c.userID]; ok {
				if _, exists := set[c]; exists {
					delete(set, c)
					close(c.send)
				}
				if len(set) == 0 {
					delete(h.clients, c.userID)
				}
			}
			h.mu.Unlock()
		case n := <-h.sendToUser:
			h.mu.RLock()
			set := h.clients[n.UserID]
			if len(set) > 0 {
				payload, _ := json.Marshal(notif.WSMessage{Event: "notification", Data: n})
				for c := range set {
					select {
					case c.send <- payload:
					default:
						// If the send buffer is full, drop connection to avoid blocking others
						close(c.send)
						delete(set, c)
					}
				}
			}
			h.mu.RUnlock()
		}
	}
}

// SendToUser queues a notification to be sent to all connections of the given user.
func (h *Hub) SendToUser(n notif.Notification) {
	h.sendToUser <- n
}
