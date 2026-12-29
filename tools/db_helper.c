#include <stdio.h>
#include <sqlite3.h>

int update_todo_status(int id, int status) {
    sqlite3 *db;
    char *err_msg = 0;
    int rc = sqlite3_open("neo_server.db", &db);
    if (rc != SQLITE_OK) {
        fprintf(stderr, "Cannot open database: %s\n", sqlite3_errmsg(db));
        sqlite3_close(db);
        return 1;
    }
    char sql[256];
    snprintf(sql, sizeof(sql), "UPDATE todos SET status = %d WHERE id = %d;", status, id);
    rc = sqlite3_exec(db, sql, 0, 0, &err_msg);
    if (rc != SQLITE_OK) {
        fprintf(stderr, "SQL error: %s\n", err_msg);
        sqlite3_free(err_msg);
        sqlite3_close(db);
        return 1;
    }
    sqlite3_close(db);
    return 0;
}
