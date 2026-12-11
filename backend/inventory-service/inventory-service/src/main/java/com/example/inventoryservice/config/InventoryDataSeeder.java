package com.example.inventoryservice.config;

import com.example.inventoryservice.entity.Ingredient;
import com.example.inventoryservice.entity.ProductIngredient;
import com.example.inventoryservice.repository.IngredientRepository;
import com.example.inventoryservice.repository.ProductIngredientRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class InventoryDataSeeder {

    @Bean
    CommandLineRunner seedInventoryData(IngredientRepository ingredientRepo,
                                        ProductIngredientRepository recipeRepo) {
        return args -> {
            if (ingredientRepo.count() > 0) {
                return;
            }

            Ingredient coffee = ingredientRepo.save(new Ingredient("Hạt cà phê Robusta & Arabica", "gram", 5000, 500));
            Ingredient condensedMilk = ingredientRepo.save(new Ingredient("Sữa đặc có đường", "ml", 4000, 400));
            Ingredient freshMilk = ingredientRepo.save(new Ingredient("Sữa tươi thanh trùng", "ml", 6000, 500));
            Ingredient tea = ingredientRepo.save(new Ingredient("Trà ô long & trà đen", "gram", 3000, 300));
            Ingredient peachSyrup = ingredientRepo.save(new Ingredient("Syrup đào & trái cây", "ml", 3000, 300));
            Ingredient matcha = ingredientRepo.save(new Ingredient("Bột Matcha Nhật Bản", "gram", 1500, 200));
            Ingredient sugar = ingredientRepo.save(new Ingredient("Đường nước pha chế", "ml", 5000, 500));
            Ingredient pastry = ingredientRepo.save(new Ingredient("Bánh ngọt nướng sẵn", "cái", 200, 20));

            // Dinh luong nguyen vat lieu mau cho cac mon trong Menu Service (ID 1..15)
            recipeRepo.saveAll(List.of(
                    new ProductIngredient(1L, coffee, 25),
                    new ProductIngredient(1L, sugar, 15),

                    new ProductIngredient(2L, coffee, 25),
                    new ProductIngredient(2L, condensedMilk, 30),

                    new ProductIngredient(3L, coffee, 15),
                    new ProductIngredient(3L, condensedMilk, 25),
                    new ProductIngredient(3L, freshMilk, 80),

                    new ProductIngredient(4L, coffee, 25),
                    new ProductIngredient(4L, freshMilk, 40),
                    new ProductIngredient(4L, condensedMilk, 20),

                    new ProductIngredient(5L, coffee, 18),
                    new ProductIngredient(6L, coffee, 18),

                    new ProductIngredient(7L, coffee, 18),
                    new ProductIngredient(7L, freshMilk, 120),

                    new ProductIngredient(8L, coffee, 18),
                    new ProductIngredient(8L, freshMilk, 120),
                    new ProductIngredient(8L, sugar, 20),

                    new ProductIngredient(9L, tea, 10),
                    new ProductIngredient(9L, peachSyrup, 30),
                    new ProductIngredient(9L, sugar, 15),

                    new ProductIngredient(10L, tea, 10),
                    new ProductIngredient(10L, peachSyrup, 25),

                    new ProductIngredient(11L, tea, 10),
                    new ProductIngredient(11L, freshMilk, 40),

                    new ProductIngredient(12L, matcha, 12),
                    new ProductIngredient(12L, freshMilk, 150),
                    new ProductIngredient(12L, sugar, 20),

                    new ProductIngredient(13L, coffee, 20),
                    new ProductIngredient(13L, condensedMilk, 30),

                    new ProductIngredient(14L, pastry, 1),
                    new ProductIngredient(15L, pastry, 1)
            ));

            System.out.println("InventoryDataSeeder - Đã khởi tạo dữ liệu mẫu nguyên vật liệu & công thức pha chế.");
        };
    }
}
