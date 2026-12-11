package com.example.inventoryservice.dto;

import java.time.LocalDateTime;

public record IngredientResponse(
    Long id,
    String name,
    String unit,
    Integer quantity,
    Integer minThreshold,
    boolean lowStock,
    LocalDateTime updatedAt
) {}
