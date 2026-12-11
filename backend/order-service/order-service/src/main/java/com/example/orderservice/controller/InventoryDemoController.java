package com.example.orderservice.controller;

import com.example.orderservice.dto.OrderCreatedMessage;
import com.example.orderservice.messaging.OrderEventProducer;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Controller phuc vu kiem thu Cau D: gui truc tiep Message toi Exchange
 * (khong qua kiem tra hop le) de quan sat Consumer xu ly du lieu sai.
 */
@RestController
@RequestMapping("/api/demo")
public class InventoryDemoController {

    private final OrderEventProducer orderEventProducer;

    public InventoryDemoController(OrderEventProducer orderEventProducer) {
        this.orderEventProducer = orderEventProducer;
    }

    @PostMapping("/order-created")
    public Map<String, String> publishOrderCreated(@RequestBody OrderCreatedMessage message) {
        orderEventProducer.sendOrderCreated(message);
        return Map.of("message", "Đã gửi Message tới inventory.queue");
    }
}
