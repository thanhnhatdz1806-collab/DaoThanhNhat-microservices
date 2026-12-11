package com.example.inventoryservice.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ProductIngredientRequest(
    @NotNull(message = "Mã sản phẩm không được để trống")
    @Positive(message = "Mã sản phẩm phải lớn hơn 0")
    Long productId,

    @NotNull(message = "Mã nguyên vật liệu không được để trống")
    @Positive(message = "Mã nguyên vật liệu phải lớn hơn 0")
    Long ingredientId,

    @NotNull(message = "Định lượng tiêu hao không được để trống")
    @Min(value = 1, message = "Định lượng tiêu hao phải lớn hơn 0")
    Integer amountRequired
) {}
