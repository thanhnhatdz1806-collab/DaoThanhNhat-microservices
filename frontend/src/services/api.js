import axios from "axios";

// Kết nối Menu Service (Product, Category, ProductImage)
export const productApi = axios.create({
  baseURL: import.meta.env.VITE_PRODUCT_API_URL,
  timeout: 10000
});

// Kết nối Order Service (Order, OrderItem, Cart, CartItem)
export const orderApi = axios.create({
  baseURL: import.meta.env.VITE_ORDER_API_URL,
  timeout: 10000
});

// Kết nối Customer Service (Customer, CustomerAddress)
export const customerApi = axios.create({
  baseURL: import.meta.env.VITE_CUSTOMER_API_URL,
  timeout: 10000
});

// Kết nối Inventory Service (Ingredient, ProductIngredient, Transaction)
export const inventoryApi = axios.create({
  baseURL: import.meta.env.VITE_INVENTORY_API_URL || "http://localhost:8084/api",
  timeout: 10000
});
