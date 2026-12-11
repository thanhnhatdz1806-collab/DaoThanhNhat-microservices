package com.example.inventoryservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record IngredientRequest(
    @NotBlank(message = "Tên nguyên vật liệu không được để trống")
    @Size(max = 200, message = "Tên nguyên vật liệu tối đa 200 ký tự")
    String name,

    @NotBlank(message = "Đơn vị tính không được để trống")
    @Size(max = 50, message = "Đơn vị tính tối đa 50 ký tự")
    String unit,

    @NotNull(message = "Số lượng tồn không được để trống")
    @PositiveOrZero(message = "Số lượng tồn phải >= 0")
    Integer quantity,

    @PositiveOrZero(message = "Ngưỡng cảnh báo phải >= 0")
    Integer minThreshold
) {}
