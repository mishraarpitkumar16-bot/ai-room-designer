#!/bin/bash
set -e

echo "Building and starting production deployment..."
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d
echo "Deployment successful."
echo "API: http://localhost:8000/api/v1"
echo "Web: http://localhost:3000"
