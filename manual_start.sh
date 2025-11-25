#!/bin/bash

# ML Platform Manual Development Startup Script
# This script starts all services individually without Docker
# Use this when Docker is not available in the environment

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_DIR="/workspace"
LOG_FILE="logs/manual_startup.log"
PID_FILE="logs/manual_services.pid"

# Functions
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
    exit 1
}

warn() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

info() {
    echo -e "${BLUE}[INFO]${NC} $1" | tee -a "$LOG_FILE"
}

# Create logs directory
mkdir -p logs

# Create missing directories
mkdir -p uploads/models uploads/temp backups

log "Starting ML Platform Manual Development Deployment"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    error "Node.js is not installed. Please install Node.js first."
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    error "npm is not installed. Please install npm first."
fi

info "Node.js version: $(node --version)"
info "npm version: $(npm --version)"

# Install backend dependencies if not already installed
if [ ! -d "backend/node_modules" ]; then
    warn "Installing backend dependencies..."
    cd backend
    
    # Try different installation methods
    if npm install --production; then
        log "Backend dependencies installed successfully"
    else
        error "Failed to install backend dependencies. Please check npm configuration."
    fi
    
    cd "$PROJECT_DIR"
else
    log "Backend dependencies already installed"
fi

# Check if PostgreSQL is available
if command -v psql &> /dev/null; then
    info "PostgreSQL is available"
else
    warn "PostgreSQL not found. Database functionality will be limited."
fi

# Check if Redis is available
if command -v redis-cli &> /dev/null; then
    info "Redis is available"
else
    warn "Redis not found. Caching and session functionality will be limited."
fi

# Function to start service in background
start_service() {
    local service_name=$1
    local command=$2
    local port=$3
    
    info "Starting $service_name on port $port..."
    
    # Start in background and save PID
    nohup bash -c "$command" > "logs/${service_name}.log" 2>&1 &
    local pid=$!
    echo "$pid:$service_name:$port" >> "$PID_FILE"
    
    # Wait a moment and check if service started
    sleep 2
    if ps -p $pid > /dev/null; then
        log "$service_name started successfully (PID: $pid)"
        return 0
    else
        error "Failed to start $service_name"
        return 1
    fi
}

# Start backend API server
start_service "backend" "cd backend && npm run dev" "8000"

# Wait for backend to initialize
sleep 5

# Start frontend development server
start_service "frontend" "npm run dev" "3000"

# Check if services are running
log "Checking service status..."

# Function to check if port is open
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        return 0
    else
        return 1
    fi
}

# Check backend
if check_port 8000; then
    log "✅ Backend API is running on http://localhost:8000"
else
    warn "❌ Backend API is not responding on port 8000"
fi

# Check frontend
if check_port 3000; then
    log "✅ Frontend is running on http://localhost:3000"
else
    warn "❌ Frontend is not responding on port 3000"
fi

# Display service information
info ""
info "🎉 ML Platform Manual Development Setup Complete!"
info ""
info "📱 Available Services:"
info "   • Frontend: http://localhost:3000"
info "   • Backend API: http://localhost:8000"
info "   • API Health: http://localhost:8000/api/health"
info ""
info "📊 Service Status:"
while IFS=: read -r pid service port; do
    if ps -p "$pid" > /dev/null 2>&1; then
        echo -e "   ✅ $service (PID: $pid) - Port $port"
    else
        echo -e "   ❌ $service (PID: $pid) - Not responding"
    fi
done < "$PID_FILE"

info ""
info "📝 Logs are available in:"
info "   • Main log: $PROJECT_DIR/logs/manual_startup.log"
info "   • Service logs: $PROJECT_DIR/logs/*.log"
info ""
info "🛠️ To stop services, run: bash manual_stop.sh"
info ""

# Save this information for easy reference
cat > logs/service_info.txt << EOF
ML Platform Manual Development Setup
====================================

Started: $(date)

Services:
$(cat "$PID_FILE" | while IFS=: read -r pid service port; do
    if ps -p "$pid" > /dev/null 2>&1; then
        echo "✅ $service (PID: $pid) - http://localhost:$port"
    else
        echo "❌ $service (PID: $pid) - Not responding"
    fi
done)

URLs:
• Frontend: http://localhost:3000
• Backend API: http://localhost:8000
• Health Check: http://localhost:8000/api/health

Logs:
• Main: $PROJECT_DIR/logs/manual_startup.log
• Services: $PROJECT_DIR/logs/\$service.log

To stop all services: bash manual_stop.sh
EOF

log "Service information saved to logs/service_info.txt"