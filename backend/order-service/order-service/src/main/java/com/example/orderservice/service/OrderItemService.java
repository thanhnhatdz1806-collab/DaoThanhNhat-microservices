package com.example.orderservice.service;

import com.example.orderservice.dto.OrderItemCreateRequest;
import com.example.orderservice.dto.OrderItemResponse;
import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.exception.ResourceNotFoundException;
import com.example.orderservice.repository.OrderItemRepository;
import com.example.orderservice.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderItemService {

    private final OrderItemRepository orderItemRepository;
    private final OrderRepository orderRepository;

    public OrderItemService(OrderItemRepository orderItemRepository, OrderRepository orderRepository) {
        this.orderItemRepository = orderItemRepository;
        this.orderRepository = orderRepository;
    }

    private OrderItemResponse toResponse(OrderItem item) {
        return new OrderItemResponse(
                item.getId(),
                item.getOrder() != null ? item.getOrder().getId() : null,
                item.getProductId(),
                item.getQuantity(),
                item.getUnitPrice()
        );
    }

    private void recalculateOrderTotal(Order order) {
        BigDecimal total = orderItemRepository.findByOrderId(order.getId())
                .stream()
                .map(i -> i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        order.setTotalAmount(total);
        orderRepository.save(order);
    }

    public List<OrderItemResponse> getAll() {
        return orderItemRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public OrderItemResponse getById(Long id) {
        OrderItem item = orderItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chi tiết đơn hàng: " + id));
        return toResponse(item);
    }

    public List<OrderItemResponse> getByOrderId(Long orderId) {
        if (!orderRepository.existsById(orderId)) {
            throw new ResourceNotFoundException("Không tìm thấy đơn hàng: " + orderId);
        }
        return orderItemRepository.findByOrderId(orderId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public OrderItemResponse create(OrderItemCreateRequest request) {
        Order order = orderRepository.findById(request.orderId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + request.orderId()));

        OrderItem item = new OrderItem();
        item.setOrder(order);
        item.setProductId(request.productId());
        item.setQuantity(request.quantity());
        item.setUnitPrice(request.unitPrice());

        OrderItem saved = orderItemRepository.save(item);
        recalculateOrderTotal(order);
        return toResponse(saved);
    }

    @Transactional
    public OrderItemResponse update(Long id, OrderItemCreateRequest request) {
        OrderItem existingItem = orderItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chi tiết đơn hàng: " + id));

        Order order = orderRepository.findById(request.orderId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + request.orderId()));

        existingItem.setOrder(order);
        existingItem.setProductId(request.productId());
        existingItem.setQuantity(request.quantity());
        existingItem.setUnitPrice(request.unitPrice());

        OrderItem saved = orderItemRepository.save(existingItem);
        recalculateOrderTotal(order);
        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        OrderItem existingItem = orderItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chi tiết đơn hàng: " + id));
        Order order = existingItem.getOrder();
        orderItemRepository.deleteById(id);
        if (order != null) {
            recalculateOrderTotal(order);
        }
    }
}
