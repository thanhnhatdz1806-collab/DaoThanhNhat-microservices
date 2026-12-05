package com.example.orderservice.service;

import com.example.orderservice.dto.CartItemRequest;
import com.example.orderservice.dto.CartItemResponse;
import com.example.orderservice.entity.Cart;
import com.example.orderservice.entity.CartItem;
import com.example.orderservice.exception.ResourceNotFoundException;
import com.example.orderservice.repository.CartItemRepository;
import com.example.orderservice.repository.CartRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CartItemService {

    private final CartItemRepository cartItemRepository;
    private final CartRepository cartRepository;

    public CartItemService(CartItemRepository cartItemRepository, CartRepository cartRepository) {
        this.cartItemRepository = cartItemRepository;
        this.cartRepository = cartRepository;
    }

    private CartItemResponse toResponse(CartItem item) {
        return new CartItemResponse(
                item.getId(),
                item.getCart() != null ? item.getCart().getId() : null,
                item.getProductId(),
                item.getQuantity(),
                item.getPrice()
        );
    }

    public List<CartItemResponse> getAll() {
        return cartItemRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CartItemResponse getById(Long id) {
        CartItem item = cartItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm trong giỏ: " + id));
        return toResponse(item);
    }

    public List<CartItemResponse> getByCartId(Long cartId) {
        if (!cartRepository.existsById(cartId)) {
            throw new ResourceNotFoundException("Không tìm thấy giỏ hàng: " + cartId);
        }
        return cartItemRepository.findByCartId(cartId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CartItemResponse create(CartItemRequest request) {
        Cart cart = cartRepository.findById(request.cartId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giỏ hàng: " + request.cartId()));

        CartItem item = new CartItem();
        item.setCart(cart);
        item.setProductId(request.productId());
        item.setQuantity(request.quantity());
        item.setPrice(request.price());

        return toResponse(cartItemRepository.save(item));
    }

    public CartItemResponse update(Long id, CartItemRequest request) {
        CartItem existingItem = cartItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm trong giỏ: " + id));

        Cart cart = cartRepository.findById(request.cartId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giỏ hàng: " + request.cartId()));

        existingItem.setCart(cart);
        existingItem.setProductId(request.productId());
        existingItem.setQuantity(request.quantity());
        existingItem.setPrice(request.price());

        return toResponse(cartItemRepository.save(existingItem));
    }

    public void delete(Long id) {
        if (!cartItemRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy sản phẩm trong giỏ: " + id);
        }
        cartItemRepository.deleteById(id);
    }
}
