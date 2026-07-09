package com.example.oraclehomework.repository;

import com.example.oraclehomework.dto.BookImportRequest;
import com.example.oraclehomework.model.Book;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.SqlOutParameter;
import org.springframework.jdbc.core.SqlParameter;
import org.springframework.jdbc.core.simple.SimpleJdbcCall;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Types;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class BookRepository {

    private final JdbcTemplate jdbcTemplate;
    private final SimpleJdbcCall addBookCall;

    public BookRepository(JdbcTemplate jdbcTemplate, DataSource dataSource) {
        this.jdbcTemplate = jdbcTemplate;
        this.addBookCall = new SimpleJdbcCall(dataSource)
                .withCatalogName("BOOK_OPERATIONS")
                .withProcedureName("ADD_BOOK")
                .withoutProcedureColumnMetaDataAccess()
                .declareParameters(
                        new SqlParameter("P_TITLE", Types.VARCHAR),
                        new SqlParameter("P_ISBN", Types.VARCHAR),
                        new SqlParameter("P_PUBLISHED_YEAR", Types.NUMERIC),
                        new SqlParameter("P_AUTHOR_FIRST_NAME", Types.VARCHAR),
                        new SqlParameter("P_AUTHOR_LAST_NAME", Types.VARCHAR),
                        new SqlParameter("P_PUBLISHER_NAME", Types.VARCHAR),
                        new SqlOutParameter("P_BOOK_ID", Types.NUMERIC)
                );
    }

    public Long importBook(BookImportRequest request) {
        Map<String, Object> parameters = new HashMap<>();
        parameters.put("P_TITLE", request.title());
        parameters.put("P_ISBN", request.isbn());
        parameters.put("P_PUBLISHED_YEAR", request.publishedYear());
        parameters.put("P_AUTHOR_FIRST_NAME", request.authorFirstName());
        parameters.put("P_AUTHOR_LAST_NAME", request.authorLastName());
        parameters.put("P_PUBLISHER_NAME", request.publisherName());

        Map<String, Object> result = addBookCall.execute(parameters);
        Number bookId = (Number) result.get("P_BOOK_ID");
        return bookId.longValue();
    }

    public List<Book> findAll() {
        return jdbcTemplate.query("""
                SELECT b.book_id,
                       b.title,
                       b.isbn,
                       b.published_year,
                       a.first_name AS author_first_name,
                       a.last_name AS author_last_name,
                       p.name AS publisher_name,
                       b.created_at
                FROM books b
                JOIN authors a ON a.author_id = b.author_id
                JOIN publishers p ON p.publisher_id = b.publisher_id
                ORDER BY b.book_id
                """, this::mapBook);
    }

    private Book mapBook(ResultSet rs, int rowNum) throws SQLException {
        Number publishedYear = (Number) rs.getObject("published_year");
        return new Book(
                rs.getLong("book_id"),
                rs.getString("title"),
                rs.getString("isbn"),
                publishedYear == null ? null : publishedYear.intValue(),
                rs.getString("author_first_name"),
                rs.getString("author_last_name"),
                rs.getString("publisher_name"),
                rs.getTimestamp("created_at").toLocalDateTime()
        );
    }
}
