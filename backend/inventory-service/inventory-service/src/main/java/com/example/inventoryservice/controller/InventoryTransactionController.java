package com.example.inventoryservice.controller;

import com.example.inventoryservice.dto.InventoryTransactionResponse;
import com.example.inventoryservice.service.InventoryProcessingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory-transactions")
public class InventoryTransactionController {

    private final InventoryProcessingService service;

    public InventoryTransactionController(InventoryProcessingService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<InventoryTransactionResponse>> getAll() {
        return ResponseEntity.ok(service.getAllTransactions());
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<InventoryTransactionResponse>> getByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(service.getTransactionsByOrderId(orderId));
    }
}
