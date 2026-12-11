package com.example.inventoryservice.service;

import com.example.inventoryservice.dto.ProductIngredientRequest;
import com.example.inventoryservice.dto.ProductIngredientResponse;
import com.example.inventoryservice.entity.Ingredient;
import com.example.inventoryservice.entity.ProductIngredient;
import com.example.inventoryservice.exception.ResourceNotFoundException;
import com.example.inventoryservice.repository.IngredientRepository;
import com.example.inventoryservice.repository.ProductIngredientRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductIngredientService {

    private final ProductIngredientRepository repository;
    private final IngredientRepository ingredientRepository;

    public ProductIngredientService(ProductIngredientRepository repository,
                                    IngredientRepository ingredientRepository) {
        this.repository = repository;
        this.ingredientRepository = ingredientRepository;
    }

    private ProductIngredientResponse toResponse(ProductIngredient pi) {
        Ingredient ing = pi.getIngredient();
        return new ProductIngredientResponse(
                pi.getId(),
                pi.getProductId(),
                ing != null ? ing.getId() : null,
                ing != null ? ing.getName() : null,
                ing != null ? ing.getUnit() : null,
                pi.getAmountRequired()
        );
    }

    public List<ProductIngredientResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    public ProductIngredientResponse getById(Long id) {
        ProductIngredient pi = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy định lượng: " + id));
        return toResponse(pi);
    }

    public List<ProductIngredientResponse> getByProductId(Long productId) {
        return repository.findByProductId(productId).stream().map(this::toResponse).toList();
    }

    public ProductIngredientResponse create(ProductIngredientRequest request) {
        Ingredient ingredient = ingredientRepository.findById(request.ingredientId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy nguyên vật liệu: " + request.ingredientId()));

        ProductIngredient pi = new ProductIngredient(
                request.productId(),
                ingredient,
                request.amountRequired()
        );
        return toResponse(repository.save(pi));
    }

    public ProductIngredientResponse update(Long id, ProductIngredientRequest request) {
        ProductIngredient existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy định lượng: " + id));
        Ingredient ingredient = ingredientRepository.findById(request.ingredientId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy nguyên vật liệu: " + request.ingredientId()));

        existing.setProductId(request.productId());
        existing.setIngredient(ingredient);
        existing.setAmountRequired(request.amountRequired());
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy định lượng: " + id);
        }
        repository.deleteById(id);
    }
}
