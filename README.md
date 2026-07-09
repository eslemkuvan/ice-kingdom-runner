# Oracle JDBC Homework

Spring Boot Maven project that connects to Oracle XE with JDBC, runs Flyway migrations, and exposes book import/list endpoints.

## What is included

- Spring Boot 3 + Java 17 + Maven
- Oracle JDBC driver (`ojdbc11`)
- Flyway migrations for `AUTHORS`, `PUBLISHERS`, `BOOKS`, and `AUDIT_LOGS`
- `TRG_BOOKS_AFTER_INSERT` trigger that writes to `AUDIT_LOGS` whenever a book is inserted
- PL/SQL package `BOOK_OPERATIONS` with `ADD_BOOK` procedure
- `POST /api/books/import`
- `GET /api/books`
- Docker Compose with Oracle XE and the Spring Boot app

## Run with Docker Compose

```bash
docker compose up --build
```

Oracle XE may take a few minutes on first startup. The application waits for the database health check before starting.

The API will be available at:

```text
http://localhost:8080
```

## Import a book

```bash
curl -X POST http://localhost:8080/api/books/import \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Database System Concepts",
    "isbn": "9780073523323",
    "publishedYear": 2010,
    "authorFirstName": "Abraham",
    "authorLastName": "Silberschatz",
    "publisherName": "McGraw-Hill"
  }'
```

Example response:

```json
{
  "id": 1,
  "message": "Book imported successfully"
}
```

## List books

```bash
curl http://localhost:8080/api/books
```

## Local run without Docker app container

Start only Oracle XE:

```bash
docker compose up oracle-xe
```

Then run the app locally:

```bash
mvn spring-boot:run
```

Default local datasource settings are in `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:oracle:thin:@localhost:1521/XEPDB1
    username: homework
    password: homework
```

## Database notes

Flyway runs these migrations at startup:

1. `V1__create_library_schema.sql` creates the four homework tables.
2. `V2__create_book_audit_trigger.sql` creates the insert trigger for `BOOKS`.
3. `V3__create_book_operations_package.sql` creates the `BOOK_OPERATIONS` package.

The REST import endpoint calls `BOOK_OPERATIONS.ADD_BOOK`, which creates the author and publisher if needed, inserts the book, and lets the trigger add an audit log row.
