import { inventoryApi } from "./api";

export const inventoryService = {
  // Nguyên vật liệu
  getAllIngredients: async () => {
    const response = await inventoryApi.get("/ingredients");
    return response.data;
  },
  createIngredient: async (data) => {
    const response = await inventoryApi.post("/ingredients", data);
    return response.data;
  },
  updateIngredient: async (id, data) => {
    const response = await inventoryApi.put(`/ingredients/${id}`, data);
    return response.data;
  },
  deleteIngredient: async (id) => {
    await inventoryApi.delete(`/ingredients/${id}`);
  },

  // Công thức nguyên vật liệu theo món
  getAllRecipes: async () => {
    const response = await inventoryApi.get("/product-ingredients");
    return response.data;
  },
  createRecipe: async (data) => {
    const response = await inventoryApi.post("/product-ingredients", data);
    return response.data;
  },
  updateRecipe: async (id, data) => {
    const response = await inventoryApi.put(`/product-ingredients/${id}`, data);
    return response.data;
  },
  deleteRecipe: async (id) => {
    await inventoryApi.delete(`/product-ingredients/${id}`);
  },

  // Lịch sử xuất/trừ kho
  getAllTransactions: async () => {
    const response = await inventoryApi.get("/inventory-transactions");
    return response.data;
  },
  getTransactionsByOrderId: async (orderId) => {
    const response = await inventoryApi.get(`/inventory-transactions/order/${orderId}`);
    return response.data;
  }
};
