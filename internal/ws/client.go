package ws

import (
    "context"
    "encoding/json"
    "time"

    "github.com/gorilla/websocket"
    "golang.org/x/time/rate"

    notif "github.com/engine/notifications/internal/notifications"
)

const (
    writeWait      = 10 * time.Second
    pongWait       = 60 * time.Second
    pingPeriod     = 30 * time.Second
    maxMessageSize = 1024 // we don't expect client->server large messages
)

// Client is a middleman between the websocket connection and the hub.
type Client struct {
    hub     *Hub
    userID  string
    conn    *websocket.Conn
    send    chan []byte
    limiter *rate.Limiter
}

func newClient(hub *Hub, userID string, conn *websocket.Conn, perSecond int, burst int) *Client {
    return &Client{
        hub:     hub,
        userID:  userID,
        conn:    conn,
        send:    make(chan []byte, 256),
        limiter: rate.NewLimiter(rate.Limit(perSecond), burst),
    }
}

// NewConnection constructs a client with default rate limiting (10/s, burst 20).
func NewConnection(hub *Hub, userID string, conn *websocket.Conn) *Client {
    return newClient(hub, userID, conn, 10, 20)
}

// Start registers the client to the hub and launches read/write pumps.
func (c *Client) Start() {
    c.hub.register <- c
    go c.writePump()
    go c.readPump()
}

func (c *Client) readPump() {
    defer func() {
        c.hub.unregister <- c
        c.conn.Close()
    }()
    c.conn.SetReadLimit(maxMessageSize)
    _ = c.conn.SetReadDeadline(time.Now().Add(pongWait))
    c.conn.SetPongHandler(func(string) error {
        _ = c.conn.SetReadDeadline(time.Now().Add(pongWait))
        return nil
    })
    for {
        _, message, err := c.conn.ReadMessage()
        if err != nil {
            break
        }
        // We support minimal client->server messages: {event:"ack"}
        var msg notif.WSMessage
        if err := json.Unmarshal(message, &msg); err == nil {
            if msg.Event == "ack" {
                // no-op for now
            }
        }
    }
}

func (c *Client) writePump() {
    ticker := time.NewTicker(pingPeriod)
    defer func() {
        ticker.Stop()
        c.conn.Close()
    }()
    for {
        select {
        case message, ok := <-c.send:
            _ = c.conn.SetWriteDeadline(time.Now().Add(writeWait))
            if !ok {
                // The hub closed the channel.
                _ = c.conn.WriteMessage(websocket.CloseMessage, []byte{})
                return
            }

            // Rate limit outgoing messages per connection.
            ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
            if err := c.limiter.Wait(ctx); err != nil {
                // If we couldn't wait, inform client once that they are rate limited.
                limited, _ := json.Marshal(notif.WSMessage{Event: "error", Data: map[string]string{"message": "rate limited"}, RateLimited: true})
                _ = c.conn.WriteMessage(websocket.TextMessage, limited)
                cancel()
                continue
            }
            cancel()

            w, err := c.conn.NextWriter(websocket.TextMessage)
            if err != nil {
                return
            }
            _, _ = w.Write(message)

            // Add queued chat messages to the current websocket message.
            n := len(c.send)
            for i := 0; i < n; i++ {
                _, _ = w.Write([]byte{'\n'})
                _, _ = w.Write(<-c.send)
            }

            if err := w.Close(); err != nil {
                return
            }
        case <-ticker.C:
            _ = c.conn.SetWriteDeadline(time.Now().Add(writeWait))
            if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
                return
            }
        }
    }
}
