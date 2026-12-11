import { Routes, Route } from "react-router-dom";
import ClientLayout from "../layouts/ClientLayout";
import AdminLayout from "../layouts/AdminLayout";
import HomePage from "../pages/client/HomePage";
import ProductListPage from "../pages/client/ProductListPage";
import ProductDetailPage from "../pages/client/ProductDetailPage";
import CartPage from "../pages/client/CartPage";
import OrderHistoryPage from "../pages/client/OrderHistoryPage";
import OrderSuccessPage from "../pages/client/OrderSuccessPage";
import DashboardPage from "../pages/admin/DashboardPage";
import CategoryManagePage from "../pages/admin/CategoryManagePage";
import ProductManagePage from "../pages/admin/ProductManagePage";
import OrderManagePage from "../pages/admin/OrderManagePage";
import CustomerManagePage from "../pages/admin/CustomerManagePage";
import InventoryManagePage from "../pages/admin/InventoryManagePage";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Route Client */}
      <Route element={<ClientLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<OrderHistoryPage />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />
      </Route>

      {/* Route Admin */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="categories" element={<CategoryManagePage />} />
        <Route path="products" element={<ProductManagePage />} />
        <Route path="orders" element={<OrderManagePage />} />
        <Route path="customers" element={<CustomerManagePage />} />
        <Route path="inventory" element={<InventoryManagePage />} />
      </Route>
    </Routes>
  );
}
