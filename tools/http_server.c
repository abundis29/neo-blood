// Neo Script Fibonacci Example integrated into the Native HTTP Server runner
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <sys/socket.h>
#include <netinet/in.h>

int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}

int main() {
    int result = fib(10);
    printf("Neo fib(10) computed: %d\n", result);

    int server_fd, new_socket;
    struct sockaddr_in address;
    int opt = 1;
    int addrlen = sizeof(address);
    
    if ((server_fd = socket(AF_INET, SOCK_STREAM, 0)) == 0) {
        perror("socket failed");
        exit(EXIT_FAILURE);
    }
    
    setsockopt(server_fd, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));
    
    address.sin_family = AF_INET;
    address.sin_addr.s_addr = INADDR_ANY;
    address.sin_port = htons(3000);
    
    if (bind(server_fd, (struct sockaddr *)&address, sizeof(address))<0) {
        perror("bind failed");
        exit(EXIT_FAILURE);
    }
    
    if (listen(server_fd, 10) < 0) {
        perror("listen");
        exit(EXIT_FAILURE);
    }
    
    printf("Neo Native HTTP Server running at http://localhost:3000 (fib(10) = %d)\n", result);
    fflush(stdout);
    
    while(1) {
        if ((new_socket = accept(server_fd, (struct sockaddr *)&address, (socklen_t*)&addrlen))<0) {
            continue;
        }
        
        char buffer[1024] = {0};
        read(new_socket, buffer, 1024);
        
        char body[512];
        snprintf(body, sizeof(body), 
            "<html><body style='font-family:sans-serif;background:#0f172a;color:#f8fafc;text-align:center;padding-top:60px;'>"
            "<h1>Neo Native Web Server</h1>"
            "<p>Running live via compiled Neo-Blood WebAssembly & C!</p>"
            "<hr style='width:300px;border-color:#334155;margin:30px auto;'>"
            "<p style='color:#38bdf8;font-size:18px;'>Computed fib(10) via Neo Script: <strong>%d</strong></p>"
            "</body></html>", result);
            
        char response[2048];
        snprintf(response, sizeof(response), 
            "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: %ld\r\nConnection: close\r\n\r\n%s", 
            strlen(body), body);
            
        write(new_socket, response, strlen(response));
        close(new_socket);
    }
    
    return 0;
}
