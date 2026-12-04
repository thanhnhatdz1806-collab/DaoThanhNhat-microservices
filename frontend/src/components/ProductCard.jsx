import { useState } from "react";

const DEFAULT_IMAGES = {
  1: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600", // Cà Phê Đen Đá
  2: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600", // Cà Phê Sữa Đá
  3: "https://images.unsplash.com/photo-1582293041079-7814c2f12063?w=600", // Bạc Xỉu Sữa Tươi
  4: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=600", // Cà Phê Muối Huế
  5: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=600", // Espresso Single Shot
  6: "https://images.unsplash.com/photo-1551030173-122aabc4489c?w=600", // Americano Đá
  7: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=600", // Cappuccino Nóng
  8: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=600", // Caramel Macchiato
  9: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600", // Trà Đào Cam Sả
  10: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600", // Trà Vải Hoa Hồng
  11: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=600", // Trà Sen Vàng Macchiato
  12: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=600", // Matcha Đá Xay
  13: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600", // Cà Phê Dừa Đá Xay
  14: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600", // Bánh Croissant Bơ Tỏi
  15: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600", // Bánh Tiramisu
};

export default function ProductCard({ product, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  const handleDecrease = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleIncrease = () => {
    setQuantity(quantity + 1);
  };

  const formatPrice = (price) => {
    return Number(price).toLocaleString("vi-VN") + " đ";
  };

  const displayImage = product.imageUrl || DEFAULT_IMAGES[product.id] || "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600";

  return (
    <div className="product-card">
      <div className="product-image-box">
        <img
          src={displayImage}
          alt={product.name}
          className="product-thumbnail"
          loading="lazy"
        />
      </div>

      <h3 className="product-title">{product.name}</h3>
      <p className="product-price">{formatPrice(product.price)}</p>

      <div className="quantity-control">
        <button type="button" className="btn-qty" onClick={handleDecrease}>-</button>
        <span className="qty-value">{quantity}</span>
        <button type="button" className="btn-qty" onClick={handleIncrease}>+</button>
      </div>

      <button
        type="button"
        className="btn-add-cart"
        onClick={() => {
          onAddToCart({ ...product, imageUrl: displayImage }, quantity);
          setQuantity(1);
        }}
      >
        Thêm vào giỏ
      </button>
    </div>
  );
}
