# Build stage
FROM golang:1.22-bookworm AS builder
WORKDIR /src

# Install build tools for CGO (sqlite)
RUN apt-get update && apt-get install -y --no-install-recommends build-essential && rm -rf /var/lib/apt/lists/*

# Cache deps
COPY api/go.mod /src/api/go.mod
WORKDIR /src/api
RUN go mod download

# Copy source
COPY api/ /src/api/

# Build
RUN --mount=type=cache,target=/root/.cache/go-build go build -o /out/api ./cmd/api
RUN --mount=type=cache,target=/root/.cache/go-build go build -o /out/migrate ./cmd/migrate

# Runtime stage
FROM debian:bookworm-slim
RUN useradd -r -u 10001 appuser
WORKDIR /app
COPY --from=builder /out/api /app/api
COPY --from=builder /out/migrate /app/migrate
COPY configs /app/configs

# Expose default port
EXPOSE 8080
USER appuser

ENV APP_APP_ENV=production
ENTRYPOINT ["/app/api"]
