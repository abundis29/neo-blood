#!/bin/bash
# Clean up previous db
rm -f neo_server.db
echo "Running Load Test..."
# Run the perf_load Neo script (which will compile and run the 1M updates)
./bin/neo.js run examples/perf_load.neo
