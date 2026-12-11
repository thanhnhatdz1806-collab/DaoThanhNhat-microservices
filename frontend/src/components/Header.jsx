import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/useCart";
import logo from "../assets/logo.png";

export default function Header() {
  const { cartCount } = useCart();

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="brand-logo">
          <img src={logo} alt="Nhật Coffee" className="brand-logo-img" />
          <span>Nhật Coffee</span>
        </Link>
        <nav className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Trang chủ
          </NavLink>
          <NavLink
            to="/products"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Thực đơn
          </NavLink>
          <NavLink
            to="/orders"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Đơn hàng
          </NavLink>
          <Link to="/admin" className="nav-link admin-tag">
            Quản trị Admin
          </Link>
        </nav>
        <div className="header-actions">
          <Link to="/cart" className="cart-badge">
            🛒 Giỏ hàng
            {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
