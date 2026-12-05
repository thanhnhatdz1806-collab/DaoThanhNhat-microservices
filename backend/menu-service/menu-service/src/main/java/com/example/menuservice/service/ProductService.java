package com.example.menuservice.service;

import com.example.menuservice.dto.ProductRequest;
import com.example.menuservice.dto.ProductResponse;
import com.example.menuservice.entity.Category;
import com.example.menuservice.entity.Product;
import com.example.menuservice.entity.ProductImage;
import com.example.menuservice.exception.ResourceNotFoundException;
import com.example.menuservice.repository.CategoryRepository;
import com.example.menuservice.repository.ProductImageRepository;
import com.example.menuservice.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository repository;
    private final CategoryRepository categoryRepository;
    private final ProductImageRepository productImageRepository;

    public ProductService(ProductRepository repository,
                          CategoryRepository categoryRepository,
                          ProductImageRepository productImageRepository) {
        this.repository = repository;
        this.categoryRepository = categoryRepository;
        this.productImageRepository = productImageRepository;
    }

    private ProductResponse toResponse(Product product) {
        String imageUrl = productImageRepository.findByProductId(product.getId())
                .stream()
                .findFirst()
                .map(ProductImage::getImageUrl)
                .orElse(null);

        Long categoryId = product.getCategory() != null ? product.getCategory().getId() : null;
        String categoryName = product.getCategory() != null ? product.getCategory().getName() : null;

        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getPrice(),
                product.getQuantity(),
                categoryId,
                categoryName,
                imageUrl
        );
    }

    public List<ProductResponse> getAll() {
        return repository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ProductResponse getById(Long id) {
        Product product = repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy sản phẩm: " + id
                        )
                );
        return toResponse(product);
    }

    public List<ProductResponse> getByCategoryId(Long categoryId) {
        return repository.findByCategoryId(categoryId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        Product product = new Product();
        product.setName(request.name().trim());
        product.setPrice(request.price());
        product.setQuantity(request.quantity() != null ? request.quantity() : 0);

        if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại sản phẩm: " + request.categoryId()));
            product.setCategory(category);
        }

        Product saved = repository.save(product);

        if (request.imageUrl() != null && !request.imageUrl().isBlank()) {
            ProductImage image = new ProductImage();
            image.setImageUrl(request.imageUrl().trim());
            image.setProduct(saved);
            productImageRepository.save(image);
        }

        return toResponse(saved);
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product existingProduct = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id));

        existingProduct.setName(request.name().trim());
        existingProduct.setPrice(request.price());
        if (request.quantity() != null) {
            existingProduct.setQuantity(request.quantity());
        }
        if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại sản phẩm: " + request.categoryId()));
            existingProduct.setCategory(category);
        } else {
            existingProduct.setCategory(null);
        }

        Product saved = repository.save(existingProduct);

        if (request.imageUrl() != null && !request.imageUrl().isBlank()) {
            List<ProductImage> images = productImageRepository.findByProductId(saved.getId());
            if (images.isEmpty()) {
                ProductImage image = new ProductImage();
                image.setImageUrl(request.imageUrl().trim());
                image.setProduct(saved);
                productImageRepository.save(image);
            } else {
                ProductImage firstImage = images.get(0);
                firstImage.setImageUrl(request.imageUrl().trim());
                productImageRepository.save(firstImage);
            }
        }

        return toResponse(saved);
    }

    @Transactional
    public boolean delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id);
        }
        List<ProductImage> images = productImageRepository.findByProductId(id);
        if (!images.isEmpty()) {
            productImageRepository.deleteAll(images);
        }
        repository.deleteById(id);
        return true;
    }
}
