CREATE OR REPLACE PACKAGE book_operations AS
    PROCEDURE add_book(
        p_title IN books.title%TYPE,
        p_isbn IN books.isbn%TYPE,
        p_published_year IN books.published_year%TYPE,
        p_author_first_name IN authors.first_name%TYPE,
        p_author_last_name IN authors.last_name%TYPE,
        p_publisher_name IN publishers.name%TYPE,
        p_book_id OUT books.book_id%TYPE
    );
END book_operations;
/

CREATE OR REPLACE PACKAGE BODY book_operations AS
    PROCEDURE add_book(
        p_title IN books.title%TYPE,
        p_isbn IN books.isbn%TYPE,
        p_published_year IN books.published_year%TYPE,
        p_author_first_name IN authors.first_name%TYPE,
        p_author_last_name IN authors.last_name%TYPE,
        p_publisher_name IN publishers.name%TYPE,
        p_book_id OUT books.book_id%TYPE
    ) AS
        v_author_id authors.author_id%TYPE;
        v_publisher_id publishers.publisher_id%TYPE;
    BEGIN
        BEGIN
            SELECT author_id
            INTO v_author_id
            FROM authors
            WHERE first_name = p_author_first_name
              AND last_name = p_author_last_name;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                INSERT INTO authors (first_name, last_name)
                VALUES (p_author_first_name, p_author_last_name)
                RETURNING author_id INTO v_author_id;
        END;

        BEGIN
            SELECT publisher_id
            INTO v_publisher_id
            FROM publishers
            WHERE name = p_publisher_name;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                INSERT INTO publishers (name)
                VALUES (p_publisher_name)
                RETURNING publisher_id INTO v_publisher_id;
        END;

        INSERT INTO books (title, isbn, published_year, author_id, publisher_id)
        VALUES (p_title, p_isbn, p_published_year, v_author_id, v_publisher_id)
        RETURNING book_id INTO p_book_id;
    END add_book;
END book_operations;
/
