#!/bin/bash
set -e

# Create necessary directories
mkdir -p ~/.dagster/storage ~/.dagster/compute_logs

# Copy configuration files
cp dagster.production.yaml ~/.dagster/dagster.yaml
cp workspace.production.yaml ~/.dagster/workspace.yaml

# Install systemd services
sudo cp systemd/dagster-webserver.service /etc/systemd/system/
sudo cp systemd/dagster-daemon.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable dagster-webserver dagster-daemon
sudo systemctl start dagster-webserver dagster-daemon

# Show status
sudo systemctl status dagster-webserver --no-pager
sudo systemctl status dagster-daemon --no-pager
