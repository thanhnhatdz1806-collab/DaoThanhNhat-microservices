import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/useCart";
import { orderService } from "../../services/orderService";
import { customerService } from "../../services/customerService";
import { getProductImage } from "../../utils/productImageHelper";
import { formatCurrency, parseApiError } from "../../utils/errorHelper";

export default function CartPage() {
  const { items, totalAmount, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState("1");
  const [shippingAddress, setShippingAddress] = useState("Tại quán");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    customerService
      .getAll()
      .then((data) => {
        setCustomers(data);
        if (data.length > 0) {
          setCustomerId(String(data[0].id));
        }
      })
      .catch(() => {
        // Customer Service offline thì vẫn đặt món với customerId mặc định = 1
      });
  }, []);

  async function handleCheckout(e) {
    e.preventDefault();
    if (items.length === 0) {
      setErrorMsg("Giỏ hàng đang trống. Vui lòng chọn món trước khi đặt hàng.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      const payload = {
        customerId: Number(customerId) || 1,
        shippingAddress: shippingAddress.trim() || "Tại quán",
        items: items.map((item) => ({
          productId: item.id,
          quantity: Number(item.quantity)
        }))
      };
      const result = await orderService.create(payload);
      clearCart();
      navigate("/order-success", { state: { order: result } });
    } catch (err) {
      const parsed = parseApiError(err, "Không thể đặt hàng! Vui lòng kiểm tra Order Service.");
      setErrorMsg(parsed.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="cart-page">
      <div className="page-header">
        <div>
          <h2>🛒 Giỏ Hàng Của Bạn</h2>
          <p>Kiểm tra lại các món đã chọn và xác nhận đặt hàng</p>
        </div>
        <Link to="/products" className="btn-secondary">
          ← Tiếp tục chọn món
        </Link>
      </div>

      {errorMsg && <div className="alert-error">⚠️ {errorMsg}</div>}

      {items.length === 0 ? (
        <div className="admin-panel" style={{ textAlign: "center", padding: 48 }}>
          <p className="muted-text" style={{ marginBottom: 16 }}>
            Giỏ hàng của bạn hiện đang trống.
          </p>
          <Link to="/products" className="btn-action">
            Khám phá thực đơn ngay
          </Link>
        </div>
      ) : (
        <div className="cart-page-grid">
          <div className="admin-panel">
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Món</th>
                    <th>Đơn giá</th>
                    <th>Số lượng</th>
                    <th>Thành tiền</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="cart-product-cell">
                          <img
                            src={getProductImage(item)}
                            alt={item.name}
                            className="table-thumb"
                          />
                          <Link to={`/products/${item.id}`} className="item-link">
                            <strong>{item.name}</strong>
                          </Link>
                        </div>
                      </td>
                      <td>{formatCurrency(item.price)}</td>
                      <td>
                        <div className="mini-qty">
                          <button
                            type="button"
                            className="btn-mini-qty"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            -
                          </button>
                          <span className="mini-qty-val">{item.quantity}</span>
                          <button
                            type="button"
                            className="btn-mini-qty"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="price-cell">
                        {formatCurrency(Number(item.price) * Number(item.quantity))}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-delete"
                          onClick={() => removeItem(item.id)}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-panel">
            <h3>💳 Thông tin đặt hàng</h3>
            <form onSubmit={handleCheckout} className="admin-form" style={{ marginTop: 14 }}>
              {customers.length > 0 && (
                <div className="form-group">
                  <label htmlFor="checkout-customer">Khách hàng</label>
                  <select
                    id="checkout-customer"
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.phone || c.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="checkout-address">Số bàn / Địa chỉ giao hàng</label>
                <input
                  id="checkout-address"
                  type="text"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Ví dụ: Bàn số 05, hoặc 123 Nguyễn Huệ"
                />
              </div>

              <div className="cart-summary">
                <div className="summary-row">
                  <span>Tổng tiền thanh toán:</span>
                  <strong className="summary-total">{formatCurrency(totalAmount)}</strong>
                </div>
                <button
                  type="submit"
                  className="btn-checkout"
                  disabled={submitting}
                >
                  {submitting ? "Đang gửi đơn hàng..." : "Xác nhận đặt hàng"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
