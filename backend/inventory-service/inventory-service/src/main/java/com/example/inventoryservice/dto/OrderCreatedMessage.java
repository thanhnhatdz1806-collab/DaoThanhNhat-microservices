package com.example.inventoryservice.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.List;

public record OrderCreatedMessage(
    @NotNull(message = "Mã đơn hàng không được để trống")
    @Positive(message = "Mã đơn hàng phải lớn hơn 0")
    Long orderId,

    Long customerId,

    @NotEmpty(message = "Đơn hàng phải có ít nhất một sản phẩm")
    List<@NotNull @Valid OrderItemMessage> items
) {}
