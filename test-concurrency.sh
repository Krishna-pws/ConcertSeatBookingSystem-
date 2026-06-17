#!/bin/bash

PORT=3000
BASE_URL="http://localhost:$PORT"

reset_db() {
  echo "Resetting database..."
  npx sequelize-cli db:migrate:undo:all > /dev/null 2>&1
  npx sequelize-cli db:migrate > /dev/null 2>&1
  
  curl -s -X POST -H "Content-Type: application/json" -d '{"rows":1,"columns":1}' "$BASE_URL/seats/generate" > /dev/null
  
  curl -s -X POST -H "Content-Type: application/json" -d '{"count":100}' "$BASE_URL/users/bulk" > /dev/null
  echo "Database reset and seeded with 1 seat and 100 users."
}

run_test() {
  local endpoint=$1
  local name=$2
  
  reset_db
  
  echo "Firing 100 concurrent requests to $endpoint ($name)..."
  
  results=$(seq 1 100 | xargs -I {} -P 100 curl -s -o /dev/null -w "%{http_code}\n" \
    -X POST \
    -H "Content-Type: application/json" \
    -d "{\"seatId\":1,\"userId\":{}}" \
    "$BASE_URL$endpoint")

  count_201=$(echo "$results" | grep -c "201" || true)
  count_409=$(echo "$results" | grep -c "409" || true)
  count_500=$(echo "$results" | grep -c "500" || true)
  count_other=$(echo "$results" | grep -vE "201|409|500" | grep -v "^$" | wc -l | tr -d ' ')

  echo "--- $name Results ---"
  echo "201 Created (Success): $count_201"
  echo "409 Conflict:          $count_409"
  echo "500 Server Error:      $count_500"
  if [ "$count_other" -gt 0 ]; then
    echo "Other HTTP codes:      $count_other"
  fi
  echo "----------------------"
  
  if [ "$count_201" -gt 1 ]; then
    echo "❌ FAILURE: Double-booking detected! ($count_201 seats booked)"
  elif [ "$count_201" -eq 1 ]; then
    echo "✅ SUCCESS: Exactly one booking succeeded."
  else
    echo "⚠️ WARNING: No bookings succeeded."
  fi
  echo ""
}

if ! curl -s -f "$BASE_URL/health" > /dev/null; then
  echo "Server is not running. Starting server in background..."
  npm run build > /dev/null
  npm run dev > /dev/null &
  SERVER_PID=$!
  sleep 4
else
  echo "Server is already running."
fi

run_test "/bookings/naive" "Naive Booking (Race Condition)"
run_test "/bookings" "Safe Booking (Pessimistic Locking)"

if [ -n "$SERVER_PID" ]; then
  echo "Stopping background server..."
  kill $SERVER_PID
fi
