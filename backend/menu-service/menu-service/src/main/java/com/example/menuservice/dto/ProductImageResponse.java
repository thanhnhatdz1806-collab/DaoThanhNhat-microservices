package com.example.menuservice.dto;

public record ProductImageResponse(
    Long id,
    String imageUrl,
    Long productId,
    String productName
) {}
