#!/bin/bash
echo "Starting stress test on http://localhost:3000/api/v1/load-test..."
for i in {1..10}
do
    echo "Request "
    curl -s http://localhost:3000/api/v1/load-test
    echo ""
done
