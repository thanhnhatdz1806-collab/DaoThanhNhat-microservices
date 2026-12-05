package com.example.orderservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
    Long id,
    Long customerId,
    BigDecimal totalAmount,
    String status,
    String shippingAddress,
    LocalDateTime createdAt,
    List<OrderItemResponse> items
) {
    public OrderResponse(Long id, BigDecimal totalAmount) {
        this(id, null, totalAmount, "PENDING", null, null, List.of());
    }
}
