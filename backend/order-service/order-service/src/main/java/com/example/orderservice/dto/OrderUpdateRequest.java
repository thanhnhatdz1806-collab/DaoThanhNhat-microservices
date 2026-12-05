package com.example.orderservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record OrderUpdateRequest(
    @Positive(message = "Mã khách hàng phải lớn hơn 0")
    Long customerId,

    @NotBlank(message = "Trạng thái không được để trống")
    @Pattern(
        regexp = "^(PENDING|CONFIRMED|PREPARING|COMPLETED|CANCELLED)$",
        message = "Trạng thái phải là PENDING, CONFIRMED, PREPARING, COMPLETED hoặc CANCELLED"
    )
    String status,

    @NotBlank(message = "Địa chỉ / Bàn phục vụ không được để trống")
    @Size(max = 500, message = "Địa chỉ tối đa 500 ký tự")
    String shippingAddress
) {}
