package com.example.orderservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record OrderStatusRequest(
    @NotBlank(message = "Trạng thái không được để trống")
    @Pattern(
        regexp = "^(PENDING|CONFIRMED|PREPARING|COMPLETED|CANCELLED)$",
        message = "Trạng thái phải là PENDING, CONFIRMED, PREPARING, COMPLETED hoặc CANCELLED"
    )
    String status
) {}
