CREATE OR REPLACE TRIGGER trg_books_after_insert
AFTER INSERT ON books
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (table_name, operation, record_id, message)
    VALUES (
        'BOOKS',
        'INSERT',
        :NEW.book_id,
        'Inserted book "' || :NEW.title || '" with id ' || :NEW.book_id
    );
END;
/
