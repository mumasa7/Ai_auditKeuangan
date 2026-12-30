.PHONY: setup setup-backend setup-frontend generate-data dev backend frontend build clean

PYTHON_VERSION ?= 3.12
BACKEND_DIR := backend
FRONTEND_DIR := frontend
BACKEND_PORT ?= 8000
FRONTEND_PORT ?= 5173

setup: setup-backend setup-frontend

setup-backend:
	@echo "==> Menyiapkan environment Python backend dengan uv..."
	cd $(BACKEND_DIR) && uv venv --python $(PYTHON_VERSION) .venv --allow-existing
	cd $(BACKEND_DIR) && uv pip install --python .venv/bin/python -r requirements.txt

setup-frontend:
	@echo "==> Menyiapkan dependency frontend React/Vite dengan npm..."
	cd $(FRONTEND_DIR) && npm install --no-audit --no-fund

generate-data:
	@echo "==> Membangkitkan dataset transactions_10k.csv & ground_truth_10k.csv..."
	cd $(BACKEND_DIR) && .venv/bin/python -m app.data_generator

dev:
	@echo "==> Menjalankan seluruh service secara paralel (Ctrl+C untuk berhenti)..."
	@echo "    Backend FastAPI : http://127.0.0.1:$(BACKEND_PORT) (Docs: /docs)"
	@echo "    Frontend Vite   : http://127.0.0.1:$(FRONTEND_PORT)"
	@trap 'kill 0' SIGINT; \
	(cd $(BACKEND_DIR) && .venv/bin/uvicorn app.main:app --reload --host 127.0.0.1 --port $(BACKEND_PORT)) & \
	(cd $(FRONTEND_DIR) && npm run dev -- --host 127.0.0.1 --port $(FRONTEND_PORT)) & \
	wait

backend:
	cd $(BACKEND_DIR) && .venv/bin/uvicorn app.main:app --reload --host 127.0.0.1 --port $(BACKEND_PORT)

frontend:
	cd $(FRONTEND_DIR) && npm run dev -- --host 127.0.0.1 --port $(FRONTEND_PORT)

build:
	cd $(FRONTEND_DIR) && npm run build

clean:
	rm -rf $(BACKEND_DIR)/.venv $(FRONTEND_DIR)/node_modules $(FRONTEND_DIR)/dist
