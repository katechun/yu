SHELL := /bin/bash
.DEFAULT_GOAL := help

# Try to pick docker-compose if available, else use docker compose
DC := $(shell if command -v docker-compose >/dev/null 2>&1; then echo docker-compose; else echo docker compose; fi)

.PHONY: help setup check docker-up docker-down docker-ps docker-logs docker-reset

help: ## Show this help
	@echo "Available targets:"
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-20s %s\n", $$1, $$2}' | sort

setup: ## Create .env from .env.example if missing
	@if [ -f .env ]; then \
		echo ".env already exists"; \
	else \
		cp .env.example .env && echo "Created .env from .env.example"; \
	fi

check: ## Print toolchain versions and environment status (non-fatal)
	@echo "Toolchain checks (missing tools are OK in Phase 1):"
	@{ command -v git >/dev/null 2>&1 && git --version; } || echo "git: not found";
	@{ command -v make >/dev/null 2>&1 && make --version | head -n1; } || echo "make: not found";
	@{ command -v docker >/dev/null 2>&1 && docker --version; } || echo "docker: not found";
	@{ command -v docker-compose >/dev/null 2>&1 && docker-compose --version; } || { command -v docker >/dev/null 2>&1 && docker compose version || echo "docker compose: not found"; };
	@{ command -v node >/dev/null 2>&1 && node -v; } || echo "node: not found";
	@{ command -v npm >/dev/null 2>&1 && npm -v; } || echo "npm: not found";
	@{ command -v psql >/dev/null 2>&1 && psql --version; } || echo "psql: not found";
	@{ command -v redis-server >/dev/null 2>&1 && redis-server --version; } || echo "redis-server: not found";
	@echo ""; \
	if [ -f .env ]; then echo ".env: present"; else echo ".env: not found (run 'make setup')"; fi

# Docker helpers (graceful if Docker is missing)
docker-up: ## Start local infra (PostgreSQL, Redis) via docker-compose
	@if ! command -v docker >/dev/null 2>&1; then \
		echo "Docker not installed. Skipping docker-up."; \
		exit 0; \
	fi
	@if command -v docker-compose >/dev/null 2>&1; then \
		docker-compose up -d; \
	else \
		docker compose up -d; \
	fi

docker-down: ## Stop and remove containers
	@if ! command -v docker >/dev/null 2>&1; then \
		echo "Docker not installed. Skipping docker-down."; \
		exit 0; \
	fi
	@if command -v docker-compose >/dev/null 2>&1; then \
		docker-compose down; \
	else \
		docker compose down; \
	fi

docker-ps: ## Show docker-compose services status
	@if ! command -v docker >/dev/null 2>&1; then \
		echo "Docker not installed. Skipping docker-ps."; \
		exit 0; \
	fi
	@if command -v docker-compose >/dev/null 2>&1; then \
		docker-compose ps; \
	else \
		docker compose ps; \
	fi

docker-logs: ## Tail logs for all containers
	@if ! command -v docker >/dev/null 2>&1; then \
		echo "Docker not installed. Skipping docker-logs."; \
		exit 0; \
	fi
	@if command -v docker-compose >/dev/null 2>&1; then \
		docker-compose logs -f; \
	else \
		docker compose logs -f; \
	fi

docker-reset: ## Remove containers and volumes (DANGEROUS)
	@if ! command -v docker >/dev/null 2>&1; then \
		echo "Docker not installed. Skipping docker-reset."; \
		exit 0; \
	fi
	@if command -v docker-compose >/dev/null 2>&1; then \
		docker-compose down -v; \
	else \
		docker compose down -v; \
	fi
