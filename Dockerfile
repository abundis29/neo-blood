FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    git \
    libsqlite3-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy project files
COPY . .

# Build the native compiler and server with SQLite support
RUN mkdir -p build && \
    cc -c tools/db_helper.c -o build/db_helper.o && \
    cc tools/neo_cli.c build/db_helper.o -o build/neo -lsqlite3

EXPOSE 3000

CMD ["./build/neo", "serve", "3000"]
EOF
