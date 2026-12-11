import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { categoryService } from "../../services/categoryService";
import { productService } from "../../services/productService";
import { orderService } from "../../services/orderService";
import { customerService } from "../../services/customerService";
import { inventoryService } from "../../services/inventoryService";
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from "../../utils/errorHelper";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    categories: 0,
    products: 0,
    orders: 0,
    customers: 0,
    ingredients: 0,
    revenue: 0
  });
  const [servicesStatus, setServicesStatus] = useState({
    menu: false,
    order: false,
    customer: false,
    inventory: false
  });
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    const [catRes, prodRes, orderRes, custRes, invRes] = await Promise.allSettled([
      categoryService.getAll(),
      productService.getAll(),
      orderService.getAll(),
      customerService.getAll(),
      inventoryService.getAllIngredients()
    ]);

    const menuOnline = catRes.status === "fulfilled" || prodRes.status === "fulfilled";
    const orderOnline = orderRes.status === "fulfilled";
    const customerOnline = custRes.status === "fulfilled";
    const inventoryOnline = invRes.status === "fulfilled";

    const categories = catRes.status === "fulfilled" ? catRes.value : [];
    const products = prodRes.status === "fulfilled" ? prodRes.value : [];
    const orders = orderRes.status === "fulfilled" ? orderRes.value : [];
    const customers = custRes.status === "fulfilled" ? custRes.value : [];
    const ingredients = invRes.status === "fulfilled" ? invRes.value : [];

    const revenue = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    setServicesStatus({
      menu: menuOnline,
      order: orderOnline,
      customer: customerOnline,
      inventory: inventoryOnline
    });
    setStats({
      categories: categories.length,
      products: products.length,
      orders: orders.length,
      customers: customers.length,
      ingredients: ingredients.length,
      revenue
    });
    setRecentOrders(orders.slice(0, 5));
    setLoading(false);
  }

  return (
    <div className="dashboard-page">
      <div className="admin-page-header">
        <div>
          <h2>📊 Tổng Quan Quản Trị Quán Cà Phê</h2>
          <p className="dashboard-subtitle">
            Theo dõi trạng thái Microservices, doanh thu và dữ liệu CRUD toàn hệ thống.
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={loadDashboard} disabled={loading}>
          {loading ? "Đang tải..." : "🔄 Làm mới"}
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h4>Loại món</h4>
          <p className="stat-value">{stats.categories}</p>
          <Link to="/admin/categories" className="stat-link">Quản lý loại món →</Link>
        </div>
        <div className="stat-card">
          <h4>Món trong thực đơn</h4>
          <p className="stat-value">{stats.products}</p>
          <Link to="/admin/products" className="stat-link">Quản lý thực đơn →</Link>
        </div>
        <div className="stat-card">
          <h4>Tổng đơn hàng</h4>
          <p className="stat-value">{stats.orders}</p>
          <Link to="/admin/orders" className="stat-link">Quản lý đơn hàng →</Link>
        </div>
        <div className="stat-card">
          <h4>Doanh thu dự kiến</h4>
          <p className="stat-value highlight">{formatCurrency(stats.revenue)}</p>
          <span className="stat-port">Không tính đơn đã hủy</span>
        </div>
        <div className="stat-card">
          <h4>Khách hàng</h4>
          <p className="stat-value">{stats.customers}</p>
          <Link to="/admin/customers" className="stat-link">Quản lý khách hàng →</Link>
        </div>
        <div className="stat-card">
          <h4>Nguyên vật liệu</h4>
          <p className="stat-value">{stats.ingredients}</p>
          <Link to="/admin/inventory" className="stat-link">Quản lý kho →</Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h4>Microservice 1</h4>
          <p className="stat-name">Menu Service</p>
          <span className="stat-port">Port 8081</span>
          <span className={`stat-status ${servicesStatus.menu ? "online" : "offline"}`}>
            {servicesStatus.menu ? "🟢 Đang hoạt động" : "🔴 Ngoại tuyến"}
          </span>
        </div>
        <div className="stat-card">
          <h4>Microservice 2</h4>
          <p className="stat-name">Order Service</p>
          <span className="stat-port">Port 8082</span>
          <span className={`stat-status ${servicesStatus.order ? "online" : "offline"}`}>
            {servicesStatus.order ? "🟢 Đang hoạt động" : "🔴 Ngoại tuyến"}
          </span>
        </div>
        <div className="stat-card">
          <h4>Microservice 3</h4>
          <p className="stat-name">Customer Service</p>
          <span className="stat-port">Port 8083</span>
          <span className={`stat-status ${servicesStatus.customer ? "online" : "offline"}`}>
            {servicesStatus.customer ? "🟢 Đang hoạt động" : "🔴 Ngoại tuyến"}
          </span>
        </div>
        <div className="stat-card">
          <h4>Microservice 4</h4>
          <p className="stat-name">Inventory Service</p>
          <span className="stat-port">Port 8084</span>
          <span className={`stat-status ${servicesStatus.inventory ? "online" : "offline"}`}>
            {servicesStatus.inventory ? "🟢 Đang hoạt động" : "🔴 Ngoại tuyến"}
          </span>
        </div>
      </div>

      <div className="admin-panel">
        <div className="panel-header">
          <h3>🧾 Đơn hàng gần đây</h3>
          <Link to="/admin/orders" className="stat-link">Xem tất cả →</Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="muted-text">Chưa có đơn hàng nào hoặc Order Service chưa khởi động.</p>
        ) : (
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Mã ĐH</th>
                  <th>Khách hàng</th>
                  <th>Bàn / Địa chỉ</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                  <th>Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || {
                    label: order.status,
                    className: "status-pending"
                  };
                  return (
                    <tr key={order.id}>
                      <td><strong>#{order.id}</strong></td>
                      <td>KH #{order.customerId}</td>
                      <td>{order.shippingAddress || "Tại quán"}</td>
                      <td className="price-cell">{formatCurrency(order.totalAmount)}</td>
                      <td>
                        <span className={`status-pill ${meta.className}`}>{meta.label}</span>
                      </td>
                      <td>{formatDateTime(order.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="quick-actions-box">
        <h3>Lối tắt thao tác nhanh</h3>
        <div className="actions-row">
          <Link to="/admin/categories" className="btn-action">📂 Thêm / Sửa loại món</Link>
          <Link to="/admin/products" className="btn-action">☕ Thêm / Sửa thực đơn</Link>
          <Link to="/admin/orders" className="btn-action">🧾 Xử lý đơn hàng</Link>
          <Link to="/admin/customers" className="btn-action">👥 Quản lý khách hàng</Link>
          <Link to="/admin/inventory" className="btn-action">📦 Quản lý kho</Link>
          <Link to="/products" className="btn-secondary">🛒 Trang đặt món Client</Link>
        </div>
      </div>
    </div>
  );
}
