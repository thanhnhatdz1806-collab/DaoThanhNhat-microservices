import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { orderService } from "../../services/orderService";
import { productService } from "../../services/productService";
import {
  formatCurrency,
  formatDateTime,
  ORDER_STATUS_META,
  parseApiError
} from "../../utils/errorHelper";

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    setLoading(true);
    setErrorMsg("");
    try {
      const [orderData, prodData] = await Promise.all([
        orderService.getAll(),
        productService.getAll().catch(() => [])
      ]);
      setOrders(orderData);
      const map = {};
      prodData.forEach((p) => {
        map[p.id] = p;
      });
      setProductsMap(map);
    } catch (err) {
      const parsed = parseApiError(
        err,
        "Không thể kết nối đến Order Service (http://localhost:8082). Vui lòng kiểm tra xem Order Service đã được khởi động chưa."
      );
      setErrorMsg(parsed.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="order-history-page">
      <div className="page-header">
        <div>
          <h2>🧾 Lịch Sử Đơn Hàng</h2>
          <p>Theo dõi trạng thái pha chế các đơn hàng đã đặt</p>
        </div>
        <button type="button" className="btn-secondary" onClick={loadOrders}>
          🔄 Làm mới
        </button>
      </div>

      {errorMsg && <div className="alert-error">⚠️ {errorMsg}</div>}

      {loading ? (
        <div className="loading-state">
          <p>⏳ Đang tải đơn hàng...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="admin-panel" style={{ textAlign: "center", padding: 40 }}>
          <p className="muted-text" style={{ marginBottom: 16 }}>
            Chưa có đơn hàng nào được tạo.
          </p>
          <Link to="/products" className="btn-action">
            Đặt món ngay
          </Link>
        </div>
      ) : (
        <div className="orders-history-list">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status] || {
              label: order.status,
              className: "status-pending"
            };
            return (
              <div key={order.id} className="order-history-card">
                <div className="order-card-head">
                  <div>
                    <strong>Đơn hàng #{order.id}</strong>
                    <span className="muted-small" style={{ marginLeft: 12 }}>
                      {formatDateTime(order.createdAt)}
                    </span>
                  </div>
                  <span className={`status-pill ${meta.className}`}>{meta.label}</span>
                </div>

                <div className="order-card-meta">
                  <span>📍 {order.shippingAddress || "Tại quán"}</span>
                </div>

                {order.items && order.items.length > 0 && (
                  <ul className="order-card-items">
                    {order.items.map((item) => (
                      <li key={item.id}>
                        <span>
                          {productsMap[item.productId]?.name || `Món #${item.productId}`} ×{" "}
                          {item.quantity}
                        </span>
                        <span>
                          {formatCurrency(Number(item.unitPrice) * Number(item.quantity))}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="order-card-foot">
                  <span>Tổng thanh toán:</span>
                  <strong className="order-total-highlight">
                    {formatCurrency(order.totalAmount)}
                  </strong>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
