#!/bin/bash

# Stop and remove existing containers if they exist
echo "Cleaning up..."
sudo docker rm -f blinkit_postgres blinkit_pgadmin || true

# Start Postgres
echo "Starting Postgres on port 5433..."
sudo docker run -d \
  --name blinkit_postgres \
  -p 5433:5432 \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=blinkit_dapp \
  -v postgres_data:/var/lib/postgresql/data \
  --restart always \
  postgres:15-alpine

# Start PGAdmin
echo "Starting PGAdmin on port 5051..."
sudo docker run -d \
  --name blinkit_pgadmin \
  -p 5051:80 \
  -e PGADMIN_DEFAULT_EMAIL=admin@admin.com \
  -e PGADMIN_DEFAULT_PASSWORD=root \
  --link blinkit_postgres:postgres \
  --restart always \
  dpage/pgadmin4

echo "Database started successfully on port 5433!"
echo "PGAdmin started successfully on port 5051!"
