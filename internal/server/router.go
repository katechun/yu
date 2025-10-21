package server

import (
    "context"
    "encoding/json"
    "log"
    "net/http"
    "strconv"
    "strings"
    "time"

    "github.com/gorilla/websocket"
    "github.com/redis/go-redis/v9"

    "github.com/engine/notifications/internal/auth"
    notif "github.com/engine/notifications/internal/notifications"
    "github.com/engine/notifications/internal/ws"
)

// Server bundles dependencies and HTTP handlers.
type Server struct {
    Hub        *ws.Hub
    Store      *notif.Store
    Service    *notif.Service
    Dispatcher *notif.Dispatcher

    RedisClient *redis.Client
    Upgrader    websocket.Upgrader
}

func New(hub *ws.Hub, store *notif.Store, service *notif.Service, dispatcher *notif.Dispatcher, redisClient *redis.Client) *Server {
    return &Server{
        Hub:         hub,
        Store:       store,
        Service:     service,
        Dispatcher:  dispatcher,
        RedisClient: redisClient,
        Upgrader: websocket.Upgrader{
            ReadBufferSize:  1024,
            WriteBufferSize: 1024,
            CheckOrigin: func(r *http.Request) bool {
                // In production, tighten this according to your domains.
                return true
            },
        },
    }
}

func (s *Server) Routes(mux *http.ServeMux) {
    mux.HandleFunc("/ws", s.handleWebSocket)
    mux.HandleFunc("/api/notifications", s.handleNotifications)
    mux.HandleFunc("/api/notifications/mark-read", s.handleMarkRead)
    mux.HandleFunc("/api/notifications/test", s.handleTestNotification)
    mux.HandleFunc("/healthz", func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusOK); _, _ = w.Write([]byte("ok")) })
}

func (s *Server) handleWebSocket(w http.ResponseWriter, r *http.Request) {
    userID, err := auth.ExtractUserID(r)
    if err != nil {
        http.Error(w, "unauthorized: "+err.Error(), http.StatusUnauthorized)
        return
    }

    conn, err := s.Upgrader.Upgrade(w, r, nil)
    if err != nil {
        log.Printf("upgrade error: %v", err)
        return
    }

    client := ws.NewConnection(s.Hub, userID, conn)
    client.Start()
}

func (s *Server) handleNotifications(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
        return
    }
    userID, err := auth.ExtractUserID(r)
    if err != nil {
        http.Error(w, "unauthorized: "+err.Error(), http.StatusUnauthorized)
        return
    }
    unreadOnly := false
    if v := r.URL.Query().Get("unread"); v != "" {
        unreadOnly = v == "1" || strings.ToLower(v) == "true"
    }
    list := s.Store.List(userID, unreadOnly)
    writeJSON(w, list)
}

func (s *Server) handleMarkRead(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
        return
    }
    userID, err := auth.ExtractUserID(r)
    if err != nil {
        http.Error(w, "unauthorized: "+err.Error(), http.StatusUnauthorized)
        return
    }
    var body struct {
        IDs []string `json:"ids"`
        All bool     `json:"all"`
    }
    _ = json.NewDecoder(r.Body).Decode(&body)
    if body.All {
        s.Store.MarkAllRead(userID)
        writeJSON(w, map[string]any{"updated": "all"})
        return
    }
    if len(body.IDs) == 0 {
        http.Error(w, "no ids provided", http.StatusBadRequest)
        return
    }
    if err := s.Store.MarkRead(userID, body.IDs); err != nil {
        http.Error(w, err.Error(), http.StatusBadRequest)
        return
    }
    writeJSON(w, map[string]any{"updated": len(body.IDs)})
}

func (s *Server) handleTestNotification(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
        return
    }
    userID, err := auth.ExtractUserID(r)
    if err != nil {
        http.Error(w, "unauthorized: "+err.Error(), http.StatusUnauthorized)
        return
    }
    var body struct {
        Message   string `json:"message"`
        UseAsync  bool   `json:"use_async"`
        DelaySecs int    `json:"delay_secs"`
    }
    _ = json.NewDecoder(r.Body).Decode(&body)
    if body.Message == "" {
        body.Message = "Hello from test notification"
    }
    ctx := r.Context()
    if body.UseAsync {
        // If delay requested and Asynq available, schedule
        if body.DelaySecs > 0 && s.Dispatcher != nil && s.Dispatcher != nil {
            // we simulate delay by waiting before enqueue to keep code simple without scheduler extension
            go func() {
                t := time.NewTimer(time.Duration(body.DelaySecs) * time.Second)
                <-t.C
                _ = s.Service.Enqueue(context.Background(), s.Service.NewNotification(userID, "test", map[string]any{"msg": body.Message, "delayed": true}))
            }()
            writeJSON(w, map[string]any{"enqueued": true, "delayed": body.DelaySecs})
            return
        }
        _ = s.Service.Enqueue(ctx, s.Service.NewNotification(userID, "test", map[string]any{"msg": body.Message}))
        writeJSON(w, map[string]any{"enqueued": true})
        return
    }
    _ = s.Service.TestNotification(ctx, userID, body.Message)
    writeJSON(w, map[string]any{"sent": true})
}

func writeJSON(w http.ResponseWriter, v interface{}) {
    w.Header().Set("Content-Type", "application/json")
    enc := json.NewEncoder(w)
    enc.SetIndent("", " ")
    _ = enc.Encode(v)
}

func (s *Server) Shutdown(ctx context.Context) error {
    if s.RedisClient != nil {
        if err := s.RedisClient.Close(); err != nil {
            return err
        }
    }
    return nil
}

// parseRate parses "rate" query param like "10/s" or "1/s". Default 10/s, burst 20.
func parseRate(sv string) (perSecond int, burst int) {
    perSecond, burst = 10, 20
    if sv == "" {
        return
    }
    parts := strings.Split(sv, "/")
    if len(parts) != 2 {
        return
    }
    if v, err := strconv.Atoi(parts[0]); err == nil {
        perSecond = v
    }
    return
}
