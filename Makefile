COMPOSE		:= docker compose

.PHONY: all up down logs ps test clean fclean re help

all: up

up:
	@$(COMPOSE) up -d --build --wait backend frontend nginx
	@echo "Ready: https://localhost:8443/transcendence/"

down:
	@$(COMPOSE) down

logs:
	@$(COMPOSE) logs -f

ps:
	@$(COMPOSE) ps

test:
	@cd backend && npm ci --silent && npm test
	@cd frontend && npm ci --silent && npm test

clean:
	@$(COMPOSE) down --remove-orphans

# Deletes the players and their matches too
fclean:
	@$(COMPOSE) down --remove-orphans --volumes

re: fclean up

help:
	@echo "make         Build and start"
	@echo "make down    Stop"
	@echo "make logs    Follow the logs"
	@echo "make ps      Show the containers"
	@echo "make test    Run the tests of the API and of the game"
	@echo "make clean   Remove the containers"
	@echo "make fclean  Remove the containers and the data"
	@echo "make re      Delete everything and start again"
