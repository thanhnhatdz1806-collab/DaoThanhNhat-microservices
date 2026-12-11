package com.example.orderservice.dto;

public record OrderItemMessage(
    Long productId,
    Integer quantity
) {}
