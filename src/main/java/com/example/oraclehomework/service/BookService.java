package com.example.oraclehomework.service;

import com.example.oraclehomework.dto.BookImportRequest;
import com.example.oraclehomework.dto.BookResponse;
import com.example.oraclehomework.repository.BookRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BookService {

    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    public Long importBook(BookImportRequest request) {
        return bookRepository.importBook(request);
    }

    public List<BookResponse> findAll() {
        return bookRepository.findAll().stream()
                .map(book -> new BookResponse(
                        book.id(),
                        book.title(),
                        book.isbn(),
                        book.publishedYear(),
                        book.authorFirstName(),
                        book.authorLastName(),
                        book.publisherName(),
                        book.createdAt()
                ))
                .toList();
    }
}
