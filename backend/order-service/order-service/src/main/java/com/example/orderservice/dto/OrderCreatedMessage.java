package com.example.orderservice.dto;

import java.util.List;

/**
 * Message gui sang Menu Service (Inventory) khi mot don hang duoc tao thanh cong.
 */
public record OrderCreatedMessage(
    Long orderId,
    Long customerId,
    List<OrderItemMessage> items
) {}
