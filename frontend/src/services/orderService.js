import { orderApi } from "./api";

export const orderService = {
  getAll: async () => {
    const response = await orderApi.get("/orders");
    return response.data;
  },
  getById: async (id) => {
    const response = await orderApi.get(`/orders/${id}`);
    return response.data;
  },
  getByCustomerId: async (customerId) => {
    const response = await orderApi.get(`/orders/customer/${customerId}`);
    return response.data;
  },
  create: async (data) => {
    const response = await orderApi.post("/orders", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await orderApi.put(`/orders/${id}`, data);
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await orderApi.patch(`/orders/${id}/status`, { status });
    return response.data;
  },
  delete: async (id) => {
    await orderApi.delete(`/orders/${id}`);
  }
};
