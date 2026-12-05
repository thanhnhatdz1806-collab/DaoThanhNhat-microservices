import { customerApi } from "./api";

export const customerAddressService = {
  getAll: async () => {
    const response = await customerApi.get("/customer-addresses");
    return response.data;
  },
  getById: async (id) => {
    const response = await customerApi.get(`/customer-addresses/${id}`);
    return response.data;
  },
  getByCustomerId: async (customerId) => {
    const response = await customerApi.get(`/customer-addresses/customer/${customerId}`);
    return response.data;
  },
  create: async (data) => {
    const response = await customerApi.post("/customer-addresses", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await customerApi.put(`/customer-addresses/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    await customerApi.delete(`/customer-addresses/${id}`);
  }
};
