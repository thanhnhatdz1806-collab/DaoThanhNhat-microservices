package com.example.inventoryservice.dto;

public record ProductIngredientResponse(
    Long id,
    Long productId,
    Long ingredientId,
    String ingredientName,
    String unit,
    Integer amountRequired
) {}
