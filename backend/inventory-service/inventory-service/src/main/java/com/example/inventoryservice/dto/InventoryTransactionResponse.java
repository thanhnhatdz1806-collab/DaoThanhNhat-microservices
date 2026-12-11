package com.example.inventoryservice.dto;

import java.time.LocalDateTime;

public record InventoryTransactionResponse(
    Long id,
    Long orderId,
    Long ingredientId,
    String ingredientName,
    Integer changeAmount,
    Integer remainingQuantity,
    String note,
    LocalDateTime createdAt
) {}
