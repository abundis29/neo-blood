#include <stdio.h>
#include <sqlite3.h>
int update_todo_status(int id, int status);
int main() {
    // Insert a dummy record first
    sqlite3 *db;
    sqlite3_open("neo_server.db", &db);
    sqlite3_exec(db, "INSERT INTO todos (id, status, task) VALUES (1, 1, 'Test Task');", 0, 0, 0);
    sqlite3_close(db);
    
    // Call the helper to update it
    int res = update_todo_status(1, 2);
    if (res == 0) printf("Database update successful!\n");
    return res;
}
