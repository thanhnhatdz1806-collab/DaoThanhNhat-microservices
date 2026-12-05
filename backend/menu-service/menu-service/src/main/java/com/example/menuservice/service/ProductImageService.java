package com.example.menuservice.service;

import com.example.menuservice.dto.ProductImageRequest;
import com.example.menuservice.dto.ProductImageResponse;
import com.example.menuservice.entity.Product;
import com.example.menuservice.entity.ProductImage;
import com.example.menuservice.exception.ResourceNotFoundException;
import com.example.menuservice.repository.ProductImageRepository;
import com.example.menuservice.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductImageService {

    private final ProductImageRepository productImageRepository;
    private final ProductRepository productRepository;

    public ProductImageService(ProductImageRepository productImageRepository, ProductRepository productRepository) {
        this.productImageRepository = productImageRepository;
        this.productRepository = productRepository;
    }

    private ProductImageResponse toResponse(ProductImage image) {
        Long productId = image.getProduct() != null ? image.getProduct().getId() : null;
        String productName = image.getProduct() != null ? image.getProduct().getName() : null;
        return new ProductImageResponse(
                image.getId(),
                image.getImageUrl(),
                productId,
                productName
        );
    }

    public List<ProductImageResponse> getAll() {
        return productImageRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ProductImageResponse getById(Long id) {
        ProductImage image = productImageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hình ảnh sản phẩm: " + id));
        return toResponse(image);
    }

    public List<ProductImageResponse> getByProductId(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Không tìm thấy sản phẩm: " + productId);
        }
        return productImageRepository.findByProductId(productId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ProductImageResponse create(ProductImageRequest request) {
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm: " + request.productId()));

        ProductImage image = new ProductImage();
        image.setImageUrl(request.imageUrl().trim());
        image.setProduct(product);

        return toResponse(productImageRepository.save(image));
    }

    public ProductImageResponse update(Long id, ProductImageRequest request) {
        ProductImage existingImage = productImageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hình ảnh sản phẩm: " + id));

        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm: " + request.productId()));

        existingImage.setImageUrl(request.imageUrl().trim());
        existingImage.setProduct(product);

        return toResponse(productImageRepository.save(existingImage));
    }

    public void delete(Long id) {
        if (!productImageRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy hình ảnh sản phẩm: " + id);
        }
        productImageRepository.deleteById(id);
    }
}
