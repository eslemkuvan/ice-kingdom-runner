package com.example.oraclehomework.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BookImportRequest(
        @NotBlank @Size(max = 250) String title,
        @Size(max = 20) String isbn,
        @Min(1000) @Max(9999) Integer publishedYear,
        @NotBlank @Size(max = 100) String authorFirstName,
        @NotBlank @Size(max = 100) String authorLastName,
        @NotBlank @Size(max = 200) String publisherName
) {
}
