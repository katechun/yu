SHELL := /bin/bash

API_DIR := api
BIN_DIR := bin

.PHONY: all build test dev run migrate-up migrate-down tidy clean docker-build docker-up docker-down

all: build

build:
	cd $(API_DIR) && go build -o ../$(BIN_DIR)/api ./cmd/api
	cd $(API_DIR) && go build -o ../$(BIN_DIR)/migrate ./cmd/migrate

run:
	cd $(API_DIR) && go run ./cmd/api

dev: run

test:
	cd $(API_DIR) && go test ./...

migrate-up:
	cd $(API_DIR) && go run ./cmd/migrate up

migrate-down:
	cd $(API_DIR) && go run ./cmd/migrate down

clean:
	rm -rf $(BIN_DIR)

docker-build:
	docker build -f $(API_DIR)/Dockerfile -t monorepo-api:latest .

docker-up:
	docker compose up --build

docker-down:
	docker compose down

tidy:
	cd $(API_DIR) && go mod tidy
