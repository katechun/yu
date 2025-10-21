package notifications

import (
	"errors"
	"sort"
	"strings"
	"sync"
)

// Store is a simple in-memory store. Replace with DB in production.
type Store struct {
	mu    sync.RWMutex
	items map[string][]Notification // userID -> notifications
}

func NewStore() *Store {
	return &Store{items: make(map[string][]Notification)}
}

func (s *Store) Add(n Notification) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.items[n.UserID] = append(s.items[n.UserID], n)
}

func (s *Store) List(userID string, unreadOnly bool) []Notification {
	s.mu.RLock()
	defer s.mu.RUnlock()
	list := append([]Notification(nil), s.items[userID]...)
	if unreadOnly {
		filtered := make([]Notification, 0, len(list))
		for _, n := range list {
			if !n.Read {
				filtered = append(filtered, n)
			}
		}
		list = filtered
	}
	// Sort newest first by CreatedAt
	sort.Slice(list, func(i, j int) bool { return list[i].CreatedAt.After(list[j].CreatedAt) })
	return list
}

func (s *Store) MarkRead(userID string, ids []string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	list, ok := s.items[userID]
	if !ok {
		return nil
	}
	idset := make(map[string]struct{}, len(ids))
	for _, id := range ids {
		idset[strings.TrimSpace(id)] = struct{}{}
	}
	if len(idset) == 0 {
		return errors.New("no ids provided")
	}
	for i := range list {
		if _, ok := idset[list[i].ID]; ok {
			list[i].Read = true
		}
	}
	s.items[userID] = list
	return nil
}

func (s *Store) MarkAllRead(userID string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	list := s.items[userID]
	for i := range list {
		list[i].Read = true
	}
	s.items[userID] = list
}
