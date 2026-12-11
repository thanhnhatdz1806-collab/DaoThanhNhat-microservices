import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";
import { productService } from "../../services/productService";
import { customerService } from "../../services/customerService";
import { inventoryService } from "../../services/inventoryService";
import {
  formatCurrency,
  formatDateTime,
  ORDER_STATUS_META,
  parseApiError
} from "../../utils/errorHelper";

const ORDER_STATUSES = ["PENDING", "CONFIRMED", "PREPARING", "COMPLETED", "CANCELLED"];

export default function OrderManagePage() {
  const [orders, setOrders] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [customersMap, setCustomersMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("ALL");

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Modal chi tiết đơn hàng
  const [detailOrder, setDetailOrder] = useState(null);
  const [orderInventoryTx, setOrderInventoryTx] = useState([]);
  const [loadingOrderTx, setLoadingOrderTx] = useState(false);

  // Modal chỉnh sửa đơn hàng
  const [editOrder, setEditOrder] = useState(null);
  const [editForm, setEditForm] = useState({
    customerId: "",
    status: "PENDING",
    shippingAddress: ""
  });
  const [editErrorMsg, setEditErrorMsg] = useState("");
  const [editFieldErrors, setEditFieldErrors] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    setLoading(true);
    setErrorMsg("");
    try {
      const [orderRes, prodRes, custRes] = await Promise.allSettled([
        orderService.getAll(),
        productService.getAll(),
        customerService.getAll()
      ]);

      if (orderRes.status === "rejected") {
        throw orderRes.reason;
      }
      setOrders(orderRes.value);

      if (prodRes.status === "fulfilled") {
        const pMap = {};
        prodRes.value.forEach((p) => {
          pMap[p.id] = p;
        });
        setProductsMap(pMap);
      }

      if (custRes.status === "fulfilled") {
        const cMap = {};
        custRes.value.forEach((c) => {
          cMap[c.id] = c;
        });
        setCustomersMap(cMap);
      }
    } catch (err) {
      const parsed = parseApiError(err, "Không thể tải danh sách đơn hàng.");
      setErrorMsg(parsed.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickStatusChange(orderId, newStatus) {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await orderService.updateStatus(orderId, newStatus);
      setSuccessMsg(`Đã cập nhật trạng thái đơn hàng #${orderId} thành ${newStatus}.`);
      await loadOrders();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể cập nhật trạng thái đơn hàng.");
      setErrorMsg(parsed.message);
    }
  }

  async function openDetailModal(order) {
    setDetailOrder(order);
    setOrderInventoryTx([]);
    setLoadingOrderTx(true);
    try {
      const txList = await inventoryService.getTransactionsByOrderId(order.id);
      setOrderInventoryTx(txList);
    } catch {
      setOrderInventoryTx([]);
    } finally {
      setLoadingOrderTx(false);
    }
  }

  function openEditModal(order) {
    setEditOrder(order);
    setEditForm({
      customerId: order.customerId ? String(order.customerId) : "",
      status: order.status || "PENDING",
      shippingAddress: order.shippingAddress || ""
    });
    setEditErrorMsg("");
    setEditFieldErrors({});
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editOrder) return;
    setSavingEdit(true);
    setEditErrorMsg("");
    setEditFieldErrors({});

    try {
      await orderService.update(editOrder.id, {
        customerId: editForm.customerId ? Number(editForm.customerId) : null,
        status: editForm.status,
        shippingAddress: editForm.shippingAddress
      });
      setSuccessMsg(`Đã cập nhật đơn hàng #${editOrder.id}.`);
      setEditOrder(null);
      await loadOrders();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể cập nhật đơn hàng.");
      setEditErrorMsg(parsed.message);
      setEditFieldErrors(parsed.fieldErrors);
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDeleteOrder(order) {
    if (!window.confirm(`Bạn có chắc muốn xóa đơn hàng #${order.id}?`)) {
      return;
    }
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await orderService.delete(order.id);
      setSuccessMsg(`Đã xóa đơn hàng #${order.id}.`);
      if (detailOrder?.id === order.id) setDetailOrder(null);
      await loadOrders();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể xóa đơn hàng.");
      setErrorMsg(parsed.message);
    }
  }

  const filteredOrders = orders.filter(
    (o) => filterStatus === "ALL" || o.status === filterStatus
  );

  return (
    <div className="admin-crud-page">
      <div className="admin-page-header">
        <div>
          <h2>🧾 Quản Lý Đơn Hàng</h2>
          <p className="dashboard-subtitle">
            Theo dõi, xem chi tiết món, cập nhật trạng thái đơn hàng phát sinh từ quy trình đặt món.
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={loadOrders}>
          🔄 Tải lại
        </button>
      </div>

      {errorMsg && <div className="alert-error">⚠️ {errorMsg}</div>}
      {successMsg && <div className="alert-success">✅ {successMsg}</div>}

      <div className="admin-panel">
        <div className="panel-header">
          <h3>Danh sách đơn hàng ({filteredOrders.length})</h3>
          <div className="filter-tabs">
            <button
              type="button"
              className={`filter-tab ${filterStatus === "ALL" ? "active" : ""}`}
              onClick={() => setFilterStatus("ALL")}
            >
              Tất cả
            </button>
            {ORDER_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                className={`filter-tab ${filterStatus === st ? "active" : ""}`}
                onClick={() => setFilterStatus(st)}
              >
                {ORDER_STATUS_META[st]?.label || st}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="muted-text">⏳ Đang tải đơn hàng...</p>
        ) : filteredOrders.length === 0 ? (
          <p className="muted-text">Không có đơn hàng nào.</p>
        ) : (
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Mã ĐH</th>
                  <th>Khách hàng</th>
                  <th>Bàn / Địa chỉ</th>
                  <th>Số món</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                  <th>Ngày tạo</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const customer = customersMap[order.customerId];
                  const meta = ORDER_STATUS_META[order.status] || {
                    label: order.status,
                    className: "status-pending"
                  };
                  return (
                    <tr key={order.id}>
                      <td><strong>#{order.id}</strong></td>
                      <td>
                        {customer ? (
                          <div>
                            <strong>{customer.name}</strong>
                            <div className="muted-small">ID #{order.customerId}</div>
                          </div>
                        ) : (
                          `Khách hàng #${order.customerId}`
                        )}
                      </td>
                      <td>{order.shippingAddress || "Tại quán"}</td>
                      <td>{order.items?.length || 0} món</td>
                      <td className="price-cell">{formatCurrency(order.totalAmount)}</td>
                      <td>
                        <select
                          className={`status-select ${meta.className}`}
                          value={order.status}
                          onChange={(e) => handleQuickStatusChange(order.id, e.target.value)}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {ORDER_STATUS_META[st]?.label || st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>{formatDateTime(order.createdAt)}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn-info"
                            onClick={() => openDetailModal(order)}
                          >
                            Chi tiết
                          </button>
                          <button
                            type="button"
                            className="btn-edit"
                            onClick={() => openEditModal(order)}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="btn-delete"
                            onClick={() => handleDeleteOrder(order)}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detailOrder && (
        <div className="modal-backdrop" onClick={() => setDetailOrder(null)}>
          <div className="modal-box modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🧾 Chi tiết đơn hàng #{detailOrder.id}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setDetailOrder(null)}
              >
                ✕
              </button>
            </div>

            <div className="order-meta-grid">
              <div>
                <span className="muted-small">Khách hàng:</span>
                <p>
                  <strong>
                    {customersMap[detailOrder.customerId]?.name ||
                      `Khách hàng #${detailOrder.customerId}`}
                  </strong>
                </p>
              </div>
              <div>
                <span className="muted-small">Bàn / Địa chỉ:</span>
                <p><strong>{detailOrder.shippingAddress || "Tại quán"}</strong></p>
              </div>
              <div>
                <span className="muted-small">Trạng thái:</span>
                <p>
                  <span
                    className={`status-pill ${
                      ORDER_STATUS_META[detailOrder.status]?.className || "status-pending"
                    }`}
                  >
                    {ORDER_STATUS_META[detailOrder.status]?.label || detailOrder.status}
                  </span>
                </p>
              </div>
              <div>
                <span className="muted-small">Thời gian đặt:</span>
                <p><strong>{formatDateTime(detailOrder.createdAt)}</strong></p>
              </div>
            </div>

            <div className="table-responsive" style={{ marginTop: 16 }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Mã SP</th>
                    <th>Tên món</th>
                    <th>Đơn giá</th>
                    <th>Số lượng</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {(detailOrder.items || []).map((item) => {
                    const prod = productsMap[item.productId];
                    const sub = Number(item.unitPrice) * Number(item.quantity);
                    return (
                      <tr key={item.id}>
                        <td>#{item.productId}</td>
                        <td><strong>{prod?.name || `Sản phẩm #${item.productId}`}</strong></td>
                        <td>{formatCurrency(item.unitPrice)}</td>
                        <td>{item.quantity}</td>
                        <td className="price-cell">{formatCurrency(sub)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="modal-total-bar">
              <span>Tổng cộng đơn hàng:</span>
              <strong>{formatCurrency(detailOrder.totalAmount)}</strong>
            </div>

            <div style={{ marginTop: 20 }}>
              <h4 style={{ marginBottom: 8 }}>📦 Xuất nguyên vật liệu qua RabbitMQ (Inventory Service)</h4>
              {loadingOrderTx ? (
                <p className="muted-text">⏳ Đang tải lịch sử xuất kho...</p>
              ) : orderInventoryTx.length === 0 ? (
                <p className="muted-text">
                  Chưa ghi nhận giao dịch xuất kho cho đơn hàng này (hoặc Inventory Service đang ngoại tuyến).
                </p>
              ) : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Nguyên vật liệu</th>
                        <th>Số lượng trừ</th>
                        <th>Tồn sau xuất</th>
                        <th>Thời gian</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orderInventoryTx.map((tx) => (
                        <tr key={tx.id}>
                          <td><strong>{tx.ingredientName}</strong></td>
                          <td>
                            <span className="status-pill status-cancelled">{tx.changeAmount}</span>
                          </td>
                          <td>{tx.remainingQuantity}</td>
                          <td>{formatDateTime(tx.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {editOrder && (
        <div className="modal-backdrop" onClick={() => setEditOrder(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>✏️ Cập nhật đơn hàng #{editOrder.id}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setEditOrder(null)}
              >
                ✕
              </button>
            </div>

            {editErrorMsg && <div className="alert-error">⚠️ {editErrorMsg}</div>}

            <form onSubmit={handleSaveEdit} noValidate className="admin-form">
              <div className="form-group">
                <label htmlFor="ord-cust">Mã khách hàng</label>
                <input
                  id="ord-cust"
                  type="number"
                  value={editForm.customerId}
                  onChange={(e) => setEditForm({ ...editForm, customerId: e.target.value })}
                />
                {editFieldErrors.customerId && (
                  <span className="field-error">{editFieldErrors.customerId}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="ord-status">Trạng thái *</label>
                <select
                  id="ord-status"
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {ORDER_STATUS_META[st]?.label || st} ({st})
                    </option>
                  ))}
                </select>
                {editFieldErrors.status && (
                  <span className="field-error">{editFieldErrors.status}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="ord-addr">Bàn / Địa chỉ giao hàng *</label>
                <input
                  id="ord-addr"
                  type="text"
                  value={editForm.shippingAddress}
                  onChange={(e) =>
                    setEditForm({ ...editForm, shippingAddress: e.target.value })
                  }
                  placeholder="Ví dụ: Bàn số 05 hoặc 123 Nguyễn Huệ"
                />
                {editFieldErrors.shippingAddress && (
                  <span className="field-error">{editFieldErrors.shippingAddress}</span>
                )}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={savingEdit}>
                  {savingEdit ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditOrder(null)}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
