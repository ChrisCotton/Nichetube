#!/bin/bash
# Quick restart for NicheStream development
#
# Default mode (no options) - runs in foreground
# ./restart-dev.sh
#
# Follow-log mode (restarts server and tails log)
# ./restart-dev.sh -f
#
# Background mode with process display
# ./restart-dev.sh -b
#
# Just check server status without restarting
# ./restart-dev.sh -s
#
# Just kill the server without restarting
# ./restart-dev.sh -k
#
# Show help with all options
# ./restart-dev.sh -h
#
#######################################################################
# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

# Project directory
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Default mode
BACKGROUND_MODE=false
STATUS_ONLY=false
FOLLOW_MODE=false
KILL_ONLY=false
FULL_RESTART_MODE=false

# Function to load environment variables from .env and .env.local
load_environment_variables() {
    echo -e "${CYAN}🔧 Loading environment variables...${NC}"
    
    # Default port
    PORT=3000
    
    # Load .env if it exists
    if [ -f ".env" ]; then
        echo -e "${CYAN}   📄 Found .env file${NC}"
        set -a
        source .env
        set +a
    fi
    
    # Load .env.local if it exists (overrides .env)
    if [ -f ".env.local" ]; then
        echo -e "${CYAN}   📄 Found .env.local file${NC}"
        set -a
        source .env.local
        set +a
    fi
    
    # Verify key variables are loaded
    if [ ! -z "$PORT" ]; then
        echo -e "${GREEN}   ✅ PORT loaded: $PORT${NC}"
    else
        echo -e "${YELLOW}   ⚠️  Warning: PORT is not set, using default 3000${NC}"
        PORT=3000
    fi
    
    if [ ! -z "$DATABASE_URL" ]; then
        local url_preview="${DATABASE_URL:0:40}..."
        echo -e "${GREEN}   ✅ DATABASE_URL loaded: $url_preview${NC}"
        
        # --- DB Sanity Test ---
        echo -e "${CYAN}   🔍 Testing connection to: $(echo $DATABASE_URL | sed -E 's/.*@//;s/\/.*//')${NC}"
        
        # Use node to run a quick query and measure duration
        DB_RESULT=$(DATABASE_URL="$DATABASE_URL" node -e "
            const { Client } = require('pg');
            const client = new Client({ connectionString: process.env.DATABASE_URL });
            const start = Date.now();
            async function test() {
                try {
                    await client.connect();
                    const res = await client.query('SELECT COUNT(*) FROM \"Video\"');
                    const duration = Date.now() - start;
                    console.log('SUCCESS:' + res.rows[0].count + ':' + duration);
                } catch (err) {
                    console.log('ERROR:' + err.message);
                } finally {
                    await client.end();
                }
            }
            test();
        " 2>/dev/null)

        if [[ $DB_RESULT == SUCCESS:* ]]; then
            # Extract video count and duration from SUCCESS:count:duration
            IFS=':' read -r _ VIDEO_COUNT DURATION <<< "$DB_RESULT"
            echo -e "${GREEN}   ✅ Connection successful! Total videos: $VIDEO_COUNT (Took ${DURATION}ms)${NC}"
        else
            ERROR_MSG=${DB_RESULT#ERROR:}
            echo -e "${RED}   ❌ Database connection failed: $ERROR_MSG${NC}"
            echo -e "${YELLOW}      Check your DATABASE_URL and network connection.${NC}"
        fi
        # ----------------------
    else
        echo -e "${YELLOW}   ⚠️  Warning: DATABASE_URL is empty${NC}"
    fi

    if [ ! -z "$YOUTUBE_API_KEY" ]; then
        local key_preview="${YOUTUBE_API_KEY:0:10}..."
        echo -e "${GREEN}   ✅ YOUTUBE_API_KEY loaded: $key_preview${NC}"
    fi
    
    echo -e "${GREEN}   ✅ Environment variables loaded and exported${NC}"
    echo ""
}

# Function to show running server processes
show_server_processes() {
    echo -e "${CYAN}🔍 Checking for running server processes...${NC}"
    
    # Check for Next.js dev processes
    NEXT_PROCESSES=$(ps aux | grep -E "next dev|npm run dev|dev:server" | grep -v grep)
    if [ ! -z "$NEXT_PROCESSES" ]; then
        echo -e "${GREEN}📋 Next.js dev processes:${NC}"
        echo "$NEXT_PROCESSES" | while read line; do
            echo -e "${YELLOW}  $line${NC}"
        done
    fi
    
    # Check for processes on port ${PORT}
    PORT_PROCESSES=$(lsof -i:${PORT} 2>/dev/null)
    if [ ! -z "$PORT_PROCESSES" ]; then
        echo -e "${GREEN}🌐 Processes on port ${PORT}:${NC}"
        echo "$PORT_PROCESSES" | while read line; do
            echo -e "${YELLOW}  $line${NC}"
        done
    else
        echo -e "${YELLOW}⚠️  No processes found on port ${PORT}${NC}"
    fi
    
    # Check if port ${PORT} is responding
    if curl -s http://localhost:${PORT} > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Server is responding on http://localhost:${PORT}${NC}"
    else
        echo -e "${YELLOW}⚠️  Server not yet responding on http://localhost:${PORT}${NC}"
    fi
}

# Function to kill running server processes
kill_server_processes() {
    echo -e "${YELLOW}💀 Killing existing Next.js dev servers...${NC}"

    # Kill Next.js dev processes
    pkill -f "next dev|npm run dev|dev:server" 2>/dev/null
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Killed Next.js dev processes${NC}"
    else
        echo -e "${YELLOW}⚠️  No Next.js dev processes found${NC}"
    fi

    # Kill any processes on port ${PORT}
    PORT_PIDS=$(lsof -ti:${PORT} 2>/dev/null)
    if [ ! -z "$PORT_PIDS" ]; then
        echo "$PORT_PIDS" | xargs kill -9 2>/dev/null
        echo -e "${GREEN}✅ Killed processes on port ${PORT}${NC}"
    else
        echo -e "${YELLOW}⚠️  No processes found on port ${PORT}${NC}"
    fi
}

# Function to show dev server logs hyperlink
show_logs_hyperlink() {
    local log_file="$1"
    local full_path="$PROJECT_DIR/$log_file"
    
    echo -e "${PURPLE}📄 Dev Server Logs: ${YELLOW}$log_file${NC}"
    
    # Provide simple, clean log file information
    echo -e "${CYAN}   📁 Log file: $log_file${NC}"
    echo -e "${CYAN}   📂 Full path: $full_path${NC}"
    
    # Also provide command to tail the logs
    echo -e "${CYAN}   🔍 To follow logs: ${YELLOW}tail -f $log_file${NC}"
    echo -e "${CYAN}   📖 To view logs: ${YELLOW}cat $log_file${NC}"
    echo ""
}

# Function to show usage
show_usage() {
    echo -e "${CYAN}Usage: $0 [OPTIONS]${NC}"
    echo -e "${CYAN}Options:${NC}"
    echo -e "  ${YELLOW}-b, --background${NC}    Run dev server in background (script exits, server continues)"
    echo -e "  ${YELLOW}-f, --follow${NC}        Restart server and tail the server log file"
    echo -e "  ${YELLOW}-F, --full-restart${NC}  Kill ALL servers, restart in background, and tail logs in foreground"
    echo -e "  ${YELLOW}-k, --kill${NC}          Kill running server processes and exit"
    echo -e "  ${YELLOW}-s, --status${NC}        Show running server processes without restarting"
    echo -e "  ${YELLOW}-h, --help${NC}          Show this help message"
    echo ""
    echo -e "${CYAN}Default Action (no options):${NC}"
    echo -e "  Run dev server in foreground (stopping script stops server)"
    echo ""
    echo -e "${CYAN}Examples:${NC}"
    echo -e "  ${GREEN}./restart-dev.sh${NC}              # Foreground mode (default)"
    echo -e "  ${GREEN}./restart-dev.sh -f${NC}           # Restart server and follow logs"
    echo -e "  ${GREEN}./restart-dev.sh -b${NC}           # Background mode"
    echo -e "  ${GREEN}./restart-dev.sh -s${NC}           # Just show server status"
    echo -e "  ${GREEN}./restart-dev.sh -k${NC}           # Just kill the server"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -b|--background)
            BACKGROUND_MODE=true
            shift
            ;;
        -f|--follow)
            FOLLOW_MODE=true
            shift
            ;;
        -F|--full-restart)
            FULL_RESTART_MODE=true
            shift
            ;;
        -k|--kill)
            KILL_ONLY=true
            shift
            ;;
        -s|--status)
            STATUS_ONLY=true
            shift
            ;;
        -h|--help)
            show_usage
            exit 0
            ;;
        *)
            echo -e "${RED}❌ Unknown option: $1${NC}"
            show_usage
            exit 1
            ;;
    esac
done

# Change to project directory first
echo -e "${YELLOW}📂 Changing to project directory...${NC}"
cd "$PROJECT_DIR" || {
    echo -e "${RED}❌ Error: Could not change to project directory: $PROJECT_DIR${NC}"
    exit 1
}

# Load environment variables for all modes that might need them
if [ "$STATUS_ONLY" = false ] && [ "$KILL_ONLY" = false ]; then
    load_environment_variables
fi

# Handle modes that don't start a server
if [ "$STATUS_ONLY" = true ]; then
    echo -e "${BLUE}🔍 Checking NicheStream Dev Server Status...${NC}"
    show_server_processes
    exit 0
fi

if [ "$KILL_ONLY" = true ]; then
    echo -e "${RED}🔪 Killing NicheStream Dev Server...${NC}"
    kill_server_processes
    exit 0
fi

# For all other modes, we restart the server, which involves killing it first.
kill_server_processes

# Wait a moment for processes to fully terminate
sleep 2

echo -e "${YELLOW}🏹 Starting fresh NicheStream dev server...${NC}"

# Start the dev server based on mode
if [ "$BACKGROUND_MODE" = true ]; then
    # Background mode
    echo -e "${BLUE}🔄 Restarting NicheStream Dev Server (Background Mode)...${NC}"
    echo -e "${CYAN}ℹ️  Server will continue running after script exits${NC}"
    show_logs_hyperlink "dev-server.log"
    
    nohup npm run dev:server > dev-server.log 2>&1 &
    DEV_PID=$!
    
    sleep 3
    
    if kill -0 $DEV_PID 2>/dev/null; then
        echo -e "${GREEN}✅ Dev server started in background (PID: $DEV_PID)${NC}"
        echo -e "${BLUE}🌐 Server should be available at: http://localhost:${PORT}${NC}"
        echo ""
        show_server_processes
        echo ""
        echo -e "${GREEN}✅ Script complete - dev server continues running${NC}"
    else
        echo -e "${RED}❌ Failed to start dev server in background${NC}"
        exit 1
    fi
elif [ "$FOLLOW_MODE" = true ] || [ "$FULL_RESTART_MODE" = true ]; then
    # Follow mode or Full Restart
    if [ "$FULL_RESTART_MODE" = true ]; then
        echo -e "${BLUE}🔄 Restarting NicheStream Dev Server (Full Restart Mode)...${NC}"
    else
        echo -e "${BLUE}🔄 Restarting NicheStream Dev Server (Follow Mode)...${NC}"
    fi
    echo -e "${CYAN}ℹ️  Server will run in background, logs will be tailed here.${NC}"
    
    nohup npm run dev:server > dev-server.log 2>&1 &
    DEV_PID=$!
    
    echo -e "${CYAN}⏳ Waiting for server to start... (PID: $DEV_PID)${NC}"
    sleep 4 # Give it a moment
    
    if kill -0 $DEV_PID 2>/dev/null; then
        echo -e "${GREEN}✅ Dev server started successfully.${NC}"
        echo -e "${BLUE}🌐 Server should be available at: http://localhost:${PORT}${NC}"
        echo -e "${CYAN}📋 Tailing logs now. Press Ctrl+C to stop viewing logs.${NC}"
        echo -e "${YELLOW}⚠️  Note: Stopping the log tail does NOT stop the server.${NC}"
        echo -e "${CYAN}🛑 To stop the server later, run: pkill -f 'next dev'${NC}"
        echo ""
        tail -f dev-server.log
    else
        echo -e "${RED}❌ Failed to start dev server.${NC}"
        echo -e "${YELLOW}📄 Checking log for errors:${NC}"
        cat dev-server.log
        exit 1
    fi
else
    # Foreground mode (default)
    echo -e "${BLUE}🔄 Restarting NicheStream Dev Server (Foreground Mode)...${NC}"
    echo -e "${CYAN}ℹ️  Use Ctrl+C to stop both script and server${NC}"
    echo ""
    show_server_processes
    echo ""
    echo -e "${PURPLE}📄 Dev Server Logs:${NC}"
    echo -e "${CYAN}   📺 Logs will be displayed directly in this terminal${NC}"
    echo ""
    echo -e "${CYAN}🏹 Starting dev server in foreground...${NC}"
    npm run dev:server
    echo -e "${YELLOW}⚠️  Dev server stopped${NC}"
fi
