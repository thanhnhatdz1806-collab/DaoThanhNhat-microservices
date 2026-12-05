package com.example.orderservice.service;

import com.example.orderservice.dto.CartItemResponse;
import com.example.orderservice.dto.CartRequest;
import com.example.orderservice.dto.CartResponse;
import com.example.orderservice.entity.Cart;
import com.example.orderservice.entity.CartItem;
import com.example.orderservice.exception.ResourceNotFoundException;
import com.example.orderservice.repository.CartItemRepository;
import com.example.orderservice.repository.CartRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;

    public CartService(CartRepository cartRepository, CartItemRepository cartItemRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
    }

    private CartResponse toResponse(Cart cart) {
        List<CartItemResponse> items = cartItemRepository.findByCartId(cart.getId())
                .stream()
                .map(i -> new CartItemResponse(
                        i.getId(),
                        cart.getId(),
                        i.getProductId(),
                        i.getQuantity(),
                        i.getPrice()
                ))
                .toList();
        return new CartResponse(
                cart.getId(),
                cart.getCustomerId(),
                cart.getCreatedAt(),
                items
        );
    }

    public List<CartResponse> getAll() {
        return cartRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CartResponse getById(Long id) {
        Cart cart = cartRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giỏ hàng: " + id));
        return toResponse(cart);
    }

    public List<CartResponse> getByCustomerId(Long customerId) {
        return cartRepository.findByCustomerId(customerId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CartResponse create(CartRequest request) {
        Cart cart = new Cart();
        cart.setCustomerId(request.customerId());
        cart.setCreatedAt(LocalDateTime.now());
        return toResponse(cartRepository.save(cart));
    }

    public CartResponse update(Long id, CartRequest request) {
        Cart existingCart = cartRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giỏ hàng: " + id));
        existingCart.setCustomerId(request.customerId());
        return toResponse(cartRepository.save(existingCart));
    }

    @Transactional
    public void delete(Long id) {
        if (!cartRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy giỏ hàng: " + id);
        }
        List<CartItem> items = cartItemRepository.findByCartId(id);
        if (!items.isEmpty()) {
            cartItemRepository.deleteAll(items);
        }
        cartRepository.deleteById(id);
    }
}
