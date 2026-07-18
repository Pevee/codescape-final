#!/bin/bash
set -e
cd /home/runner/workspace/artifacts/api-server
exec python3 -m uvicorn python_api.main:app \
  --host 0.0.0.0 \
  --port "${PORT:-8080}" \
  --reload \
  --reload-dir python_api
