package com.example.inventoryservice.controller;

import com.example.inventoryservice.dto.ProductIngredientRequest;
import com.example.inventoryservice.dto.ProductIngredientResponse;
import com.example.inventoryservice.service.ProductIngredientService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/product-ingredients")
public class ProductIngredientController {

    private final ProductIngredientService service;

    public ProductIngredientController(ProductIngredientService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<ProductIngredientResponse>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductIngredientResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ProductIngredientResponse>> getByProductId(@PathVariable Long productId) {
        return ResponseEntity.ok(service.getByProductId(productId));
    }

    @PostMapping
    public ResponseEntity<ProductIngredientResponse> create(@Valid @RequestBody ProductIngredientRequest request) {
        return new ResponseEntity<>(service.create(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductIngredientResponse> update(@PathVariable Long id,
                                                            @Valid @RequestBody ProductIngredientRequest request) {
        return ResponseEntity.ok(service.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
