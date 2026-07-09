package com.example.oraclehomework.dto;

import java.time.LocalDateTime;

public record BookResponse(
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
