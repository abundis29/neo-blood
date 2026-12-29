#!/bin/bash
# Clean up previous db
rm -f neo_server.db
sqlite3 neo_server.db "CREATE TABLE todos (id INTEGER PRIMARY KEY, status INTEGER, task TEXT);"

echo "Starting server performance stress test (routing 100,000 requests)..."
# Compile the server logic
./bin/neo.js build examples/server_final.neo build/server_final.wasm

# Time the routing logic performance
# We'll call the logic directly from the host if integrated, 
# but for now we'll simulate the load with the CLI runner.
time for i in {1..100000}
do
    ./bin/neo.js run examples/server_final.neo > /dev/null
done
echo "Stress test complete."
