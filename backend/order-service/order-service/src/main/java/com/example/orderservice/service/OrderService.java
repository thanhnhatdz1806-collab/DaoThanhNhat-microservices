package com.example.orderservice.service;

import com.example.orderservice.client.ProductClient;
import com.example.orderservice.dto.EmailMessage;
import com.example.orderservice.dto.OrderCreatedMessage;
import com.example.orderservice.dto.OrderItemMessage;
import com.example.orderservice.dto.OrderItemRequest;
import com.example.orderservice.dto.OrderItemResponse;
import com.example.orderservice.dto.OrderRequest;
import com.example.orderservice.dto.OrderResponse;
import com.example.orderservice.dto.OrderStatusRequest;
import com.example.orderservice.dto.OrderUpdateRequest;
import com.example.orderservice.dto.ProductResponse;
import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.exception.ResourceNotFoundException;
import com.example.orderservice.messaging.EmailProducer;
import com.example.orderservice.messaging.OrderEventProducer;
import com.example.orderservice.repository.OrderItemRepository;
import com.example.orderservice.repository.OrderRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductClient productClient;
    private final OrderEventProducer orderEventProducer;
    private final EmailProducer emailProducer;

    public OrderService(OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository,
                        ProductClient productClient,
                        OrderEventProducer orderEventProducer,
                        EmailProducer emailProducer) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.productClient = productClient;
        this.orderEventProducer = orderEventProducer;
        this.emailProducer = emailProducer;
    }

    public ProductResponse getProduct(Long productId) {
        return productClient.getById(productId);
    }

    private OrderItemResponse toItemResponse(OrderItem item) {
        return new OrderItemResponse(
                item.getId(),
                item.getOrder() != null ? item.getOrder().getId() : null,
                item.getProductId(),
                item.getQuantity(),
                item.getUnitPrice()
        );
    }

    private OrderResponse toResponse(Order order, List<OrderItem> items) {
        List<OrderItemResponse> itemResponses = items.stream()
                .map(this::toItemResponse)
                .toList();
        return new OrderResponse(
                order.getId(),
                order.getCustomerId(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getShippingAddress(),
                order.getCreatedAt(),
                itemResponses
        );
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
        return toResponse(order, items);
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        BigDecimal totalAmount = BigDecimal.ZERO;

        // 1. Khởi tạo đơn hàng
        Order order = new Order();
        order.setCustomerId(request.customerId() != null ? request.customerId() : 1L);
        order.setStatus("PENDING");
        String address = (request.shippingAddress() != null && !request.shippingAddress().isBlank())
                ? request.shippingAddress().trim()
                : "Tại quán";
        order.setShippingAddress(address);
        order.setCreatedAt(LocalDateTime.now());
        order.setTotalAmount(BigDecimal.ZERO);

        Order savedOrder = orderRepository.save(order);

        List<OrderItem> orderItems = new ArrayList<>();

        // 2. Duyệt qua từng sản phẩm trong yêu cầu đặt hàng
        for (OrderItemRequest item : request.items()) {
            // Gọi Product Service (Menu Service) để lấy thông tin và đơn giá
            ProductResponse product = productClient.getById(item.productId());

            // Kiểm tra tồn kho (giao tiếp đồng bộ bằng RestClient) trước khi nhận đơn
            if (product.quantity() != null && product.quantity() < item.quantity()) {
                throw new IllegalArgumentException("Món \"" + product.name()
                        + "\" không đủ số lượng (còn " + product.quantity() + ")");
            }

            // Tính thành tiền: đơn giá x số lượng
            BigDecimal amount = product.price().multiply(BigDecimal.valueOf(item.quantity()));

            // Tính tổng tiền đơn hàng
            totalAmount = totalAmount.add(amount);

            // Tạo OrderItem tương ứng
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setProductId(item.productId());
            orderItem.setQuantity(item.quantity());
            orderItem.setUnitPrice(product.price());

            orderItems.add(orderItem);
        }

        // 3. Cập nhật tổng tiền đơn hàng
        savedOrder.setTotalAmount(totalAmount);
        orderRepository.save(savedOrder);

        // 4. Lưu danh sách chi tiết đơn hàng (order_items)
        List<OrderItem> savedItems = orderItemRepository.saveAll(orderItems);

        // 5. Gửi Message bất đồng bộ sang Menu Service (Inventory) và Email Queue
        //    Chỉ gửi sau khi giao dịch lưu đơn hàng đã commit thành công
        OrderCreatedMessage message = new OrderCreatedMessage(
                savedOrder.getId(),
                savedOrder.getCustomerId(),
                savedItems.stream()
                        .map(i -> new OrderItemMessage(i.getProductId(), i.getQuantity()))
                        .toList()
        );
        EmailMessage emailMessage = new EmailMessage(
                "khachhang@nhatcoffee.vn",
                "Xác nhận đơn hàng #" + savedOrder.getId(),
                "Đơn hàng #" + savedOrder.getId() + " tổng tiền " + savedOrder.getTotalAmount() + " đ đã được tiếp nhận."
        );
        publishAfterCommit(message, emailMessage);

        // 6. Trả về OrderResponse
        return toResponse(savedOrder, savedItems);
    }

    private void publishAfterCommit(OrderCreatedMessage message, EmailMessage emailMessage) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    orderEventProducer.sendOrderCreated(message);
                    emailProducer.sendMessage(emailMessage);
                }
            });
        } else {
            orderEventProducer.sendOrderCreated(message);
            emailProducer.sendMessage(emailMessage);
        }
    }

    public List<OrderResponse> getAll() {
        return orderRepository.findAll(Sort.by(Sort.Direction.DESC, "id"))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public OrderResponse getById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
        return toResponse(order);
    }

    public List<OrderResponse> getByCustomerId(Long customerId) {
        return orderRepository.findByCustomerId(customerId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public OrderResponse update(Long id, OrderUpdateRequest request) {
        Order existingOrder = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));

        if (request.customerId() != null) {
            existingOrder.setCustomerId(request.customerId());
        }
        existingOrder.setStatus(request.status().trim());
        existingOrder.setShippingAddress(request.shippingAddress().trim());

        Order saved = orderRepository.save(existingOrder);
        return toResponse(saved);
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatusRequest request) {
        Order existingOrder = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
        existingOrder.setStatus(request.status().trim());
        Order saved = orderRepository.save(existingOrder);
        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id);
        }
        List<OrderItem> items = orderItemRepository.findByOrderId(id);
        if (!items.isEmpty()) {
            orderItemRepository.deleteAll(items);
        }
        orderRepository.deleteById(id);
    }
}
