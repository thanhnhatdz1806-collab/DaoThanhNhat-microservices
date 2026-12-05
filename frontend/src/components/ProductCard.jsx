import { useState } from "react";
import { Link } from "react-router-dom";
import { getProductImage } from "../utils/productImageHelper";
import { formatCurrency } from "../utils/errorHelper";

export default function ProductCard({ product, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  const handleDecrease = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleIncrease = () => {
    setQuantity(quantity + 1);
  };

  const displayImage = getProductImage(product);

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-card-link">
        <div className="product-image-box">
          <img
            src={displayImage}
            alt={product.name}
            className="product-thumbnail"
            loading="lazy"
          />
          {product.categoryName && (
            <span className="product-category-tag">{product.categoryName}</span>
          )}
        </div>
        <h3 className="product-title">{product.name}</h3>
      </Link>

      <p className="product-price">{formatCurrency(product.price)}</p>

      <div className="quantity-control">
        <button type="button" className="btn-qty" onClick={handleDecrease}>
          -
        </button>
        <span className="qty-value">{quantity}</span>
        <button type="button" className="btn-qty" onClick={handleIncrease}>
          +
        </button>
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
