package com.example.customerservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CustomerAddressRequest(
    @NotNull(message = "Mã khách hàng không được để trống")
    @Positive(message = "Mã khách hàng phải lớn hơn 0")
    Long customerId,

    @NotBlank(message = "Tên người nhận không được để trống")
    @Size(max = 200, message = "Tên người nhận tối đa 200 ký tự")
    String recipientName,

    @NotBlank(message = "Số điện thoại nhận hàng không được để trống")
    @Pattern(regexp = "^(0|\\+84)[0-9]{9,10}$", message = "Số điện thoại không hợp lệ (bắt đầu bằng 0 hoặc +84, gồm 10-11 số)")
    String phone,

    @NotBlank(message = "Địa chỉ đường phố không được để trống")
    @Size(max = 500, message = "Địa chỉ tối đa 500 ký tự")
    String streetAddress,

    @Size(max = 100, message = "Tên thành phố tối đa 100 ký tự")
    String city,

    Boolean isDefault
) {}
