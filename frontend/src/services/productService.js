import { productApi } from "./api";

export const productService = {
  getAll: async () => {
    const response = await productApi.get("/products");
    return response.data;
  },
  getById: async (id) => {
    const response = await productApi.get(`/products/${id}`);
    return response.data;
  },
  getByCategoryId: async (categoryId) => {
    const response = await productApi.get(`/products/category/${categoryId}`);
    return response.data;
  },
  create: async (data) => {
    const response = await productApi.post("/products", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await productApi.put(`/products/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    await productApi.delete(`/products/${id}`);
  },
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await productApi.post("/uploads", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
  }
};
