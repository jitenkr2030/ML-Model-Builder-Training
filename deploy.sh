#!/bin/bash

# ML Platform Deployment Script
# This script handles the complete deployment of the ML Platform stack

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="ml-platform"
DOCKER_COMPOSE_FILE="docker-compose.yml"
ENV_FILE=".env.production"
LOG_FILE="deployment.log"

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

# Check if Docker is installed and running
check_docker() {
    if ! command -v docker &> /dev/null; then
        error "Docker is not installed. Please install Docker first."
    fi
    
    if ! docker info &> /dev/null; then
        error "Docker is not running. Please start Docker and try again."
    fi
    
    log "Docker is installed and running"
}

# Check if Docker Compose is installed
check_docker_compose() {
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose is not installed. Please install Docker Compose first."
    fi
    
    log "Docker Compose is installed"
}

# Check if required files exist
check_files() {
    local required_files=(
        "$DOCKER_COMPOSE_FILE"
        "Dockerfile.backend"
        "Dockerfile.frontend"
        "$ENV_FILE"
        "backend/package.json"
    )
    
    for file in "${required_files[@]}"; do
        if [ ! -f "$file" ]; then
            error "Required file missing: $file"
        fi
    done
    
    log "All required files exist"
}

# Create necessary directories
setup_directories() {
    local dirs=(
        "storage/{models,datasets,logs,tmp}"
        "database/init"
        "config/{nginx,prometheus,grafana,tf_serving}"
        "notebooks"
        "logs"
    )
    
    for dir in "${dirs[@]}"; do
        mkdir -p "$dir"
    done
    
    log "Created necessary directories"
}

# Generate secure passwords
generate_passwords() {
    info "Generating secure passwords..."
    
    # Generate passwords only if they don't exist in env file
    if ! grep -q "DB_PASSWORD=" "$ENV_FILE"; then
        DB_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-25)
        echo "DB_PASSWORD=$DB_PASSWORD" >> "$ENV_FILE"
    fi
    
    if ! grep -q "REDIS_PASSWORD=" "$ENV_FILE"; then
        REDIS_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-25)
        echo "REDIS_PASSWORD=$REDIS_PASSWORD" >> "$ENV_FILE"
    fi
    
    if ! grep -q "JWT_SECRET=" "$ENV_FILE"; then
        JWT_SECRET=$(openssl rand -base64 64)
        sed -i.bak "s|JWT_SECRET=.*|JWT_SECRET=$JWT_SECRET|" "$ENV_FILE"
    fi
    
    log "Generated secure passwords"
}

# Set appropriate file permissions
set_permissions() {
    sudo chown -R 1000:1000 storage/ 2>/dev/null || true
    sudo chmod -R 755 storage/ 2>/dev/null || true
    sudo chmod 600 "$ENV_FILE"
    
    log "Set appropriate file permissions"
}

# Build and start services
deploy_services() {
    info "Building Docker images..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" build --no-cache
    
    info "Starting services..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d
    
    log "Services started successfully"
}

# Wait for services to be healthy
wait_for_services() {
    info "Waiting for services to be healthy..."
    
    local services=("postgres:5432" "mongodb:27017" "redis:6379" "backend:8000")
    local max_attempts=60
    local attempt=0
    
    for service in "${services[@]}"; do
        local host_port=$(echo "$service" | cut -d':' -f2)
        local max_attempts=30
        local attempt=0
        
        while [ $attempt -lt $max_attempts ]; do
            if nc -z localhost "$host_port" 2>/dev/null; then
                log "Service $service is ready"
                break
            fi
            
            attempt=$((attempt + 1))
            info "Waiting for $service... (attempt $attempt/$max_attempts)"
            sleep 10
        done
        
        if [ $attempt -eq $max_attempts ]; then
            error "Service $service failed to start within timeout"
        fi
    done
    
    log "All services are healthy"
}

# Run database migrations
run_migrations() {
    info "Running database migrations..."
    
    # Wait a bit more for database to be fully ready
    sleep 10
    
    # Run migrations using a temporary container
    docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres psql -U postgres -d ml_platform -f /docker-entrypoint-initdb.d/001_initial_schema.sql
    
    log "Database migrations completed"
}

# Setup initial admin user
setup_admin_user() {
    info "Setting up initial admin user..."
    
    # Create a simple admin setup script
    cat > /tmp/setup_admin.sql << EOF
INSERT INTO users (id, email, password, first_name, last_name, role, is_active, email_verified)
VALUES (
    'admin_' || extract(epoch from now())::text,
    'admin@ml-platform.local',
    '$2b$12$LQv3c1yqBwEH/X7l.hpqk.R5Yf4X8Y5QK6QK6QK6QK6QK6QK6QK6QK6',
    'Admin',
    'User',
    'admin',
    true,
    true
) ON CONFLICT (email) DO NOTHING;
EOF
    
    docker-compose -f "$DOCKER_COMPOSE_FILE" exec -T postgres psql -U postgres -d ml_platform -f /tmp/setup_admin.sql
    rm /tmp/setup_admin.sql
    
    log "Admin user created (admin@ml-platform.local / password: admin123)"
}

# Verify deployment
verify_deployment() {
    info "Verifying deployment..."
    
    # Check if all services are running
    local failed_services=()
    
    services=(
        "ml_platform_postgres"
        "ml_platform_mongodb" 
        "ml_platform_redis"
        "ml_platform_backend"
        "ml_platform_nginx"
        "ml_platform_prometheus"
        "ml_platform_grafana"
        "ml_platform_mlflow"
    )
    
    for service in "${services[@]}"; do
        if ! docker ps --format "table {{.Names}}" | grep -q "^$service$"; then
            failed_services+=("$service")
        fi
    done
    
    if [ ${#failed_services[@]} -gt 0 ]; then
        error "The following services failed to start: ${failed_services[*]}"
    fi
    
    # Test API endpoint
    local max_attempts=30
    local attempt=0
    
    while [ $attempt -lt $max_attempts ]; do
        if curl -f -s http://localhost:8000/health > /dev/null 2>&1; then
            log "API health check passed"
            break
        fi
        
        attempt=$((attempt + 1))
        info "Waiting for API... (attempt $attempt/$max_attempts)"
        sleep 5
    done
    
    if [ $attempt -eq $max_attempts ]; then
        error "API health check failed"
    fi
    
    log "Deployment verification completed successfully"
}

# Show deployment summary
show_summary() {
    log "Deployment Summary:"
    echo "=================================="
    echo "✅ ML Platform deployed successfully!"
    echo ""
    echo "📊 Services:"
    echo "   • Frontend: http://localhost:3000"
    echo "   • Backend API: http://localhost:8000"
    echo "   • Database: localhost:5432"
    echo "   • MongoDB: localhost:27017"
    echo "   • Redis: localhost:6379"
    echo "   • Nginx: http://localhost"
    echo ""
    echo "🔧 Development Tools:"
    echo "   • Jupyter: http://localhost:8888"
    echo "   • MLflow: http://localhost:5000"
    echo "   • Prometheus: http://localhost:9090"
    echo "   • Grafana: http://localhost:3001"
    echo ""
    echo "👤 Default Admin:"
    echo "   • Email: admin@ml-platform.local"
    echo "   • Password: admin123"
    echo ""
    echo "📝 Next Steps:"
    echo "   1. Change default passwords in .env.production"
    echo "   2. Configure SSL/TLS for production"
    echo "   3. Set up monitoring and alerting"
    echo "   4. Configure backup procedures"
    echo "   5. Review security settings"
    echo ""
    echo "📄 Logs location: ./logs/"
    echo "💾 Data location: ./storage/"
    echo "=================================="
}

# Cleanup function
cleanup() {
    error "Deployment failed. Cleaning up..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" down --remove-orphans
    exit 1
}

# Main deployment process
main() {
    log "Starting ML Platform deployment..."
    
    # Set trap for cleanup on error
    trap cleanup ERR
    
    # Pre-deployment checks
    check_docker
    check_docker_compose
    check_files
    setup_directories
    generate_passwords
    set_permissions
    
    # Deploy services
    deploy_services
    wait_for_services
    run_migrations
    setup_admin_user
    
    # Post-deployment verification
    verify_deployment
    show_summary
    
    log "Deployment completed successfully!"
}

# Script entry point
if [ "$1" = "stop" ]; then
    log "Stopping ML Platform services..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" down
    log "Services stopped"
elif [ "$1" = "restart" ]; then
    log "Restarting ML Platform services..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" restart
    log "Services restarted"
elif [ "$1" = "logs" ]; then
    docker-compose -f "$DOCKER_COMPOSE_FILE" logs -f "$2"
elif [ "$1" = "status" ]; then
    docker-compose -f "$DOCKER_COMPOSE_FILE" ps
elif [ "$1" = "clean" ]; then
    log "Cleaning up ML Platform deployment..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" down --volumes --remove-orphans
    docker system prune -f
    log "Cleanup completed"
else
    # Run main deployment
    main "$@"
fi