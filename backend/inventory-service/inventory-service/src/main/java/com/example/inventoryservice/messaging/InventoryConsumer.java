package com.example.inventoryservice.messaging;

import com.example.inventoryservice.config.RabbitMQConfig;
import com.example.inventoryservice.dto.OrderCreatedMessage;
import com.example.inventoryservice.service.InventoryProcessingService;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.Set;
import java.util.stream.Collectors;

@Component
public class InventoryConsumer {

    private final InventoryProcessingService processingService;
    private final Validator validator;

    public InventoryConsumer(InventoryProcessingService processingService, Validator validator) {
        this.processingService = processingService;
        this.validator = validator;
    }

    @RabbitListener(queues = RabbitMQConfig.INVENTORY_QUEUE)
    public void receiveOrderCreated(OrderCreatedMessage message) {
        System.out.println("Inventory Consumer - Nhận Message: " + message);
        System.out.println("Consumer Thread: " + Thread.currentThread().getName());

        Set<ConstraintViolation<OrderCreatedMessage>> violations = validator.validate(message);
        if (!violations.isEmpty()) {
            String errors = violations.stream()
                    .map(v -> v.getPropertyPath() + ": " + v.getMessage())
                    .collect(Collectors.joining("; "));
            System.err.println("Inventory Consumer - Message không hợp lệ: " + errors);
            throw new AmqpRejectAndDontRequeueException("Message không hợp lệ: " + errors);
        }

        try {
            processingService.processOrderIngredients(message);
            System.out.println("Inventory Consumer - Đã xử lý nguyên vật liệu cho đơn hàng #" + message.orderId());
        } catch (IllegalArgumentException ex) {
            System.err.println("Inventory Consumer - Lỗi xử lý đơn hàng #"
                    + message.orderId() + ": " + ex.getMessage());
            throw new AmqpRejectAndDontRequeueException(ex.getMessage(), ex);
        }
    }
}
