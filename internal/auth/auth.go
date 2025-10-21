package auth

import (
	"errors"
	"net/http"
	"strings"
)

// ExtractUserID reads the user ID from an Authorization bearer token or X-User-ID header.
// In this demo implementation, we accept a bearer token in the form "user:<id>" or use the X-User-ID header.
// In production, swap this with your real authentication/verification.
func ExtractUserID(r *http.Request) (string, error) {
	// Prefer explicit header for tests
	if uid := r.Header.Get("X-User-ID"); uid != "" {
		return uid, nil
	}

	authz := r.Header.Get("Authorization")
	if authz == "" {
		// Support query param token for WebSocket initiation convenience
		authz = r.URL.Query().Get("token")
		if authz == "" {
			return "", errors.New("missing auth token")
		}
		// If provided directly in token query param, normalize to just token value
		if strings.HasPrefix(authz, "Bearer ") {
			authz = strings.TrimPrefix(authz, "Bearer ")
		}
	}

	if strings.HasPrefix(strings.ToLower(authz), "bearer ") {
		authz = strings.TrimSpace(authz[7:])
	}

	// Very simple token format: user:<id>
	if strings.HasPrefix(authz, "user:") {
		return strings.TrimPrefix(authz, "user:"), nil
	}

	return "", errors.New("invalid auth token format")
}
