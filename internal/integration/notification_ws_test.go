package integration

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"testing"
	"time"

	"github.com/gorilla/websocket"

	notif "github.com/engine/notifications/internal/notifications"
	"github.com/engine/notifications/internal/server"
	"github.com/engine/notifications/internal/ws"
)

func newTestServer(t *testing.T) (*httptest.Server, *ws.Hub, *notif.Store) {
	hub := ws.NewHub()
	store := notif.NewStore()
	dispatcher := notif.NewDispatcher(hub, store, nil, nil)
	svc := notif.NewService(store, dispatcher)
	go hub.Run()
	mux := http.NewServeMux()
	srv := server.New(hub, store, svc, dispatcher, nil)
	srv.Routes(mux)
	return httptest.NewServer(mux), hub, store
}

func wsURL(base string) string {
	u, _ := url.Parse(base)
	u.Scheme = "ws"
	return u.String()
}

func TestWebSocketReceivesTestNotification(t *testing.T) {
	ts, _, _ := newTestServer(t)
	defer ts.Close()

	uid := "user123"
	dialer := websocket.Dialer{}
	u := wsURL(ts.URL) + "/ws?token=user:" + uid
	conn, _, err := dialer.Dial(u, nil)
	if err != nil {
		t.Fatalf("dial ws: %v", err)
	}
	defer conn.Close()

	// Trigger test notification via REST
	body := bytes.NewBufferString(`{"message":"hello from test"}`)
	req, _ := http.NewRequest(http.MethodPost, ts.URL+"/api/notifications/test", body)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer user:"+uid)
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatalf("post test: %v", err)
	}
	if resp.StatusCode != 200 {
		t.Fatalf("unexpected status: %d", resp.StatusCode)
	}
	_ = resp.Body.Close()

	_ = conn.SetReadDeadline(time.Now().Add(2 * time.Second))
	_, msg, err := conn.ReadMessage()
	if err != nil {
		t.Fatalf("read ws: %v", err)
	}
	// payload is WSMessage with Event=notification
	var wsmsg notif.WSMessage
	if err := json.Unmarshal(msg, &wsmsg); err != nil {
		t.Fatalf("unmarshal ws msg: %v (%s)", err, string(msg))
	}
	if wsmsg.Event != "notification" {
		t.Fatalf("expected event 'notification', got %s", wsmsg.Event)
	}
	// Decode inner notification
	b, _ := json.Marshal(wsmsg.Data)
	var n notif.Notification
	if err := json.Unmarshal(b, &n); err != nil {
		t.Fatalf("unmarshal notification: %v", err)
	}
	if n.UserID != uid {
		t.Fatalf("wrong user id: %s", n.UserID)
	}
	if n.Type != "test" {
		t.Fatalf("wrong type: %s", n.Type)
	}

	// Check history REST
	req2, _ := http.NewRequest(http.MethodGet, ts.URL+"/api/notifications", nil)
	req2.Header.Set("Authorization", "Bearer user:"+uid)
	resp2, err := http.DefaultClient.Do(req2)
	if err != nil {
		t.Fatalf("get history: %v", err)
	}
	if resp2.StatusCode != 200 {
		t.Fatalf("unexpected status code: %d", resp2.StatusCode)
	}
	var list []notif.Notification
	if err := json.NewDecoder(resp2.Body).Decode(&list); err != nil {
		t.Fatalf("decode history: %v", err)
	}
	_ = resp2.Body.Close()
	if len(list) == 0 {
		t.Fatalf("expected at least 1 notification in history")
	}

	// Mark as read
	body3 := bytes.NewBufferString(`{"ids":["` + n.ID + `"]}`)
	req3, _ := http.NewRequest(http.MethodPost, ts.URL+"/api/notifications/mark-read", body3)
	req3.Header.Set("Content-Type", "application/json")
	req3.Header.Set("Authorization", "Bearer user:"+uid)
	resp3, err := http.DefaultClient.Do(req3)
	if err != nil {
		t.Fatalf("mark read: %v", err)
	}
	if resp3.StatusCode != 200 {
		t.Fatalf("unexpected status: %d", resp3.StatusCode)
	}
	_ = resp3.Body.Close()
}
