#!/bin/bash

# ML Platform Manual Development Stop Script
# This script stops all manually started services

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

PID_FILE="logs/manual_services.pid"
LOG_FILE="logs/manual_startup.log"

log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Create logs directory if it doesn't exist
mkdir -p logs

log "Stopping ML Platform Manual Development Services..."

# Check if PID file exists
if [ ! -f "$PID_FILE" ]; then
    warn "No PID file found. Services may not be running."
    exit 0
fi

# Stop services by PID
while IFS=: read -r pid service port; do
    if ps -p "$pid" > /dev/null 2>&1; then
        log "Stopping $service (PID: $pid)..."
        kill "$pid" 2>/dev/null || true
        
        # Wait for graceful shutdown
        for i in {1..5}; do
            if ! ps -p "$pid" > /dev/null 2>&1; then
                break
            fi
            sleep 1
        done
        
        # Force kill if still running
        if ps -p "$pid" > /dev/null 2>&1; then
            warn "Force killing $service (PID: $pid)..."
            kill -9 "$pid" 2>/dev/null || true
        fi
        
        log "✅ $service stopped"
    else
        warn "⚠️ $service (PID: $pid) was not running"
    fi
done < "$PID_FILE"

# Clean up PID file
rm -f "$PID_FILE"
log "PID file removed"

# Check for any remaining Node.js processes
log "Checking for remaining Node.js processes..."
remaining_nodes=$(pgrep -f "npm.*dev\|node.*dev" || true)

if [ -n "$remaining_nodes" ]; then
    warn "Found remaining Node.js processes: $remaining_nodes"
    warn "Killing remaining processes..."
    pkill -f "npm.*dev\|node.*dev" || true
    sleep 2
    
    # Check again
    if pgrep -f "npm.*dev\|node.*dev" > /dev/null; then
        warn "Some processes still running. Force killing..."
        pkill -9 -f "npm.*dev\|node.*dev" || true
    fi
fi

# Verify all services are stopped
log "Verifying services are stopped..."

# Check ports
ports=(3000 8000)
for port in "${ports[@]}"; do
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        warn "Port $port is still in use"
        # Try to find and kill the process
        pid=$(lsof -ti:$port)
        if [ -n "$pid" ]; then
            warn "Killing process on port $port (PID: $pid)"
            kill -9 "$pid" 2>/dev/null || true
        fi
    else
        log "✅ Port $port is free"
    fi
done

# Final check
if pgrep -f "npm.*dev\|node.*dev" > /dev/null; then
    warn "Some Node.js processes may still be running"
else
    log "✅ All services stopped successfully"
fi

log ""
log "🎉 ML Platform Manual Development Stopped"
log "To start again, run: bash manual_start.sh"
log ""

# Clean up service info file
rm -f logs/service_info.txt

# Add stop timestamp to log
echo "[$(date +'%Y-%m-%d %H:%M:%S')] Manual services stopped" >> "$LOG_FILE"