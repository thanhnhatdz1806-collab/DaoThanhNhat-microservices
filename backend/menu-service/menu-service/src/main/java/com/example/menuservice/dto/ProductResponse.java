package com.example.menuservice.dto;

import java.math.BigDecimal;

public record ProductResponse(
    Long id,
    String name,
    BigDecimal price,
    Integer quantity,
    Long categoryId,
    String categoryName,
    String imageUrl
) {
    public ProductResponse(Long id, String name, BigDecimal price) {
        this(id, name, price, 0, null, null, null);
    }

    public ProductResponse(Long id, String name, BigDecimal price, String imageUrl) {
        this(id, name, price, 0, null, null, imageUrl);
    }
}
