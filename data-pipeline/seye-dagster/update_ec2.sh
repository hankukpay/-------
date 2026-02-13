#!/bin/bash
set -e

# 최신 코드 가져오기
git pull

source .venv/bin/activate

uv sync

# dbt prepare 실행
dagster-dbt project prepare-and-package --file seye_dagster/resources/dbt_resource.py

# Copy configuration files
cp dagster.production.yaml ~/.dagster/dagster.yaml
cp workspace.production.yaml ~/.dagster/workspace.yaml

# daemon 재시작
sudo systemctl daemon-reload
sudo systemctl restart dagster-webserver dagster-daemon

# 상태 확인
sudo systemctl status dagster-webserver --no-pager
sudo systemctl status dagster-daemon --no-pager
