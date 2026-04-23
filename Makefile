.PHONY: dev prod clean test-backend test-ml test-frontend test-e2e test-all

dev:
	sh scripts/dev.sh

prod:
	sh scripts/prod.sh

clean:
	docker-compose down -v
	docker-compose -f docker-compose.prod.yml down -v
	find . -type d -name "__pycache__" -exec rm -rf {} +

test-backend:
	cd backend && pytest

test-ml:
	cd ml-service && pytest

test-frontend:
	cd frontend && npm test

test-e2e:
	cd frontend && npx playwright test

test-all:
	cd backend && pytest
	cd ml-service && pytest
	cd frontend && npm test
	cd frontend && npx playwright test
