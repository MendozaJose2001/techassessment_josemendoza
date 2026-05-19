#!/bin/sh
# wait-for-db.sh
#
# Blocks until a TCP port is accepting connections, then exec's the given command.
# Used in the backend container to delay uvicorn startup until MySQL is ready.
#
# Usage: wait-for-db.sh <host> <port> <command> [args...]
# Example: wait-for-db.sh db 3306 uvicorn main:app --host 0.0.0.0 --port 8000
#
# Requires: netcat (nc) — installed in the backend Dockerfile.

HOST=$1
PORT=$2
shift 2

echo "Waiting for $HOST:$PORT..."
while ! nc -z $HOST $PORT; do
  sleep 1
done
echo "Database ready — starting backend"

# Replace this shell process with the target command so it becomes PID 1
# and receives signals (SIGTERM, etc.) correctly.
exec "$@"