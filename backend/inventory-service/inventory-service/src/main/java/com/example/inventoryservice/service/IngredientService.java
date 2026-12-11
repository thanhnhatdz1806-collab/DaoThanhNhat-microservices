package com.example.inventoryservice.service;

import com.example.inventoryservice.dto.IngredientRequest;
import com.example.inventoryservice.dto.IngredientResponse;
import com.example.inventoryservice.entity.Ingredient;
import com.example.inventoryservice.exception.ResourceNotFoundException;
import com.example.inventoryservice.repository.IngredientRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class IngredientService {

    private final IngredientRepository ingredientRepository;

    public IngredientService(IngredientRepository ingredientRepository) {
        this.ingredientRepository = ingredientRepository;
    }

    private IngredientResponse toResponse(Ingredient ingredient) {
        int qty = ingredient.getQuantity() != null ? ingredient.getQuantity() : 0;
        int min = ingredient.getMinThreshold() != null ? ingredient.getMinThreshold() : 0;
        return new IngredientResponse(
                ingredient.getId(),
                ingredient.getName(),
                ingredient.getUnit(),
                qty,
                min,
                qty <= min,
                ingredient.getUpdatedAt()
        );
    }

    public List<IngredientResponse> getAll() {
        return ingredientRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public IngredientResponse getById(Long id) {
        Ingredient ingredient = ingredientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nguyên vật liệu: " + id));
        return toResponse(ingredient);
    }

    public IngredientResponse create(IngredientRequest request) {
        Ingredient ingredient = new Ingredient();
        ingredient.setName(request.name().trim());
        ingredient.setUnit(request.unit().trim());
        ingredient.setQuantity(request.quantity());
        ingredient.setMinThreshold(request.minThreshold() != null ? request.minThreshold() : 100);
        ingredient.setUpdatedAt(LocalDateTime.now());
        return toResponse(ingredientRepository.save(ingredient));
    }

    public IngredientResponse update(Long id, IngredientRequest request) {
        Ingredient existing = ingredientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nguyên vật liệu: " + id));
        existing.setName(request.name().trim());
        existing.setUnit(request.unit().trim());
        existing.setQuantity(request.quantity());
        if (request.minThreshold() != null) {
            existing.setMinThreshold(request.minThreshold());
        }
        existing.setUpdatedAt(LocalDateTime.now());
        return toResponse(ingredientRepository.save(existing));
    }

    public void delete(Long id) {
        if (!ingredientRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy nguyên vật liệu: " + id);
        }
        ingredientRepository.deleteById(id);
    }
}
