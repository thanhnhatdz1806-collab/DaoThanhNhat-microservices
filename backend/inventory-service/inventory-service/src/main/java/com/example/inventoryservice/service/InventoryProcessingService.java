package com.example.inventoryservice.service;

import com.example.inventoryservice.dto.InventoryTransactionResponse;
import com.example.inventoryservice.dto.OrderCreatedMessage;
import com.example.inventoryservice.dto.OrderItemMessage;
import com.example.inventoryservice.entity.Ingredient;
import com.example.inventoryservice.entity.InventoryTransaction;
import com.example.inventoryservice.entity.ProductIngredient;
import com.example.inventoryservice.repository.IngredientRepository;
import com.example.inventoryservice.repository.InventoryTransactionRepository;
import com.example.inventoryservice.repository.ProductIngredientRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class InventoryProcessingService {

    private final IngredientRepository ingredientRepository;
    private final ProductIngredientRepository productIngredientRepository;
    private final InventoryTransactionRepository transactionRepository;

    public InventoryProcessingService(IngredientRepository ingredientRepository,
                                      ProductIngredientRepository productIngredientRepository,
                                      InventoryTransactionRepository transactionRepository) {
        this.ingredientRepository = ingredientRepository;
        this.productIngredientRepository = productIngredientRepository;
        this.transactionRepository = transactionRepository;
    }

    /**
     * Xu ly tru nguyen vat lieu khi tiep nhan don hang tu RabbitMQ.
     */
    @Transactional
    public void processOrderIngredients(OrderCreatedMessage message) {
        Map<Long, Integer> totalRequiredByIngredient = new LinkedHashMap<>();

        for (OrderItemMessage item : message.items()) {
            List<ProductIngredient> recipes = productIngredientRepository.findByProductId(item.productId());
            if (recipes.isEmpty()) {
                System.out.println("Inventory - Sản phẩm #" + item.productId()
                        + " chưa có công thức nguyên vật liệu, bỏ qua.");
                continue;
            }
            for (ProductIngredient recipe : recipes) {
                Long ingredientId = recipe.getIngredient().getId();
                int needed = recipe.getAmountRequired() * item.quantity();
                totalRequiredByIngredient.merge(ingredientId, needed, Integer::sum);
            }
        }

        if (totalRequiredByIngredient.isEmpty()) {
            return;
        }

        // 1. Kiem tra ton kho truoc khi tru (all-or-nothing)
        Map<Long, Ingredient> ingredients = new LinkedHashMap<>();
        for (Map.Entry<Long, Integer> entry : totalRequiredByIngredient.entrySet()) {
            Ingredient ing = ingredientRepository.findById(entry.getKey())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Không tìm thấy nguyên vật liệu #" + entry.getKey()));
            int current = ing.getQuantity() != null ? ing.getQuantity() : 0;
            if (current < entry.getValue()) {
                throw new IllegalArgumentException(
                        "Nguyên vật liệu \"" + ing.getName() + "\" không đủ (còn "
                                + current + " " + ing.getUnit() + ", cần " + entry.getValue() + ")");
            }
            ingredients.put(entry.getKey(), ing);
        }

        // 2. Tru nguyen vat lieu va ghi lich su giao dich kho
        for (Map.Entry<Long, Ingredient> entry : ingredients.entrySet()) {
            Ingredient ing = entry.getValue();
            int used = totalRequiredByIngredient.get(entry.getKey());
            int before = ing.getQuantity() != null ? ing.getQuantity() : 0;
            int after = before - used;

            ing.setQuantity(after);
            ing.setUpdatedAt(LocalDateTime.now());
            ingredientRepository.save(ing);

            InventoryTransaction tx = new InventoryTransaction(
                    message.orderId(),
                    ing.getId(),
                    ing.getName(),
                    -used,
                    after,
                    "Xuất nguyên vật liệu cho đơn hàng #" + message.orderId()
            );
            transactionRepository.save(tx);

            System.out.println("Inventory - " + ing.getName() + ": " + before + " -> " + after
                    + " " + ing.getUnit() + " (Đơn #" + message.orderId() + ")");
        }
    }

    public List<InventoryTransactionResponse> getAllTransactions() {
        return transactionRepository.findAll(Sort.by(Sort.Direction.DESC, "id"))
                .stream()
                .map(this::toTxResponse)
                .toList();
    }

    public List<InventoryTransactionResponse> getTransactionsByOrderId(Long orderId) {
        return transactionRepository.findByOrderId(orderId)
                .stream()
                .map(this::toTxResponse)
                .toList();
    }

    private InventoryTransactionResponse toTxResponse(InventoryTransaction tx) {
        return new InventoryTransactionResponse(
                tx.getId(),
                tx.getOrderId(),
                tx.getIngredientId(),
                tx.getIngredientName(),
                tx.getChangeAmount(),
                tx.getRemainingQuantity(),
                tx.getNote(),
                tx.getCreatedAt()
        );
    }
}
