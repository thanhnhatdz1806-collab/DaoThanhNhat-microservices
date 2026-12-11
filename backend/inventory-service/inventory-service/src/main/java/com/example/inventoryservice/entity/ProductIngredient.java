package com.example.inventoryservice.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "product_ingredients")
public class ProductIngredient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "ingredient_id", nullable = false)
    private Ingredient ingredient;

    @Column(name = "amount_required", nullable = false)
    private Integer amountRequired;

    public ProductIngredient() {
    }

    public ProductIngredient(Long productId, Ingredient ingredient, Integer amountRequired) {
        this.productId = productId;
        this.ingredient = ingredient;
        this.amountRequired = amountRequired;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public Ingredient getIngredient() {
        return ingredient;
    }

    public void setIngredient(Ingredient ingredient) {
        this.ingredient = ingredient;
    }

    public Integer getAmountRequired() {
        return amountRequired;
    }

    public void setAmountRequired(Integer amountRequired) {
        this.amountRequired = amountRequired;
    }
}
