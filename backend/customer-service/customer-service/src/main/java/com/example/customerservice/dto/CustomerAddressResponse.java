package com.example.customerservice.dto;

public record CustomerAddressResponse(
    Long id,
    Long customerId,
    String customerName,
    String recipientName,
    String phone,
    String streetAddress,
    String city,
    Boolean isDefault
) {}
