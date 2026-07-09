package com.example.oraclehomework.model;

import java.time.LocalDateTime;

public record Book(
        Long id,
        String title,
        String isbn,
        Integer publishedYear,
        String authorFirstName,
        String authorLastName,
        String publisherName,
        LocalDateTime createdAt
) {
}
