import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { productService } from "../../services/productService";
import { productImageService } from "../../services/productImageService";
import { useCart } from "../../context/useCart";
import { getProductImage } from "../../utils/productImageHelper";
import { formatCurrency, parseApiError } from "../../utils/errorHelper";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [activeImage, setActiveImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadDetail() {
      setLoading(true);
      setErrorMsg("");
      try {
        const [prod, imgs] = await Promise.all([
          productService.getById(id),
          productImageService.getByProductId(id).catch(() => [])
        ]);
        if (ignore) return;
        setProduct(prod);
        setImages(imgs);
        setActiveImage(imgs[0]?.imageUrl || getProductImage(prod));
      } catch (err) {
        if (ignore) return;
        const parsed = parseApiError(err, "Không tìm thấy thông tin món.");
        setErrorMsg(parsed.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadDetail();
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="loading-state">
        <p>⏳ Đang tải chi tiết món...</p>
      </div>
    );
  }

  if (errorMsg || !product) {
    return (
      <div className="error-state">
        <p>{errorMsg || "Sản phẩm không tồn tại."}</p>
        <Link to="/products" className="btn-action">
          ← Quay lại thực đơn
        </Link>
      </div>
    );
  }

  const displayImage = activeImage || getProductImage(product);

  function handleAdd() {
    addToCart({ ...product, imageUrl: displayImage }, quantity);
    alert(`Đã thêm ${quantity} "${product.name}" vào giỏ hàng!`);
  }

  function handleBuyNow() {
    addToCart({ ...product, imageUrl: displayImage }, quantity);
    navigate("/cart");
  }

  return (
    <div className="product-detail-page">
      <Link to="/products" className="back-link">
        ← Quay lại thực đơn
      </Link>

      <div className="product-detail-card">
        <div className="detail-gallery">
          <div className="detail-main-image">
            <img src={displayImage} alt={product.name} />
          </div>
          {images.length > 1 && (
            <div className="detail-thumbs">
              {images.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  className={`thumb-btn ${activeImage === img.imageUrl ? "active" : ""}`}
                  onClick={() => setActiveImage(img.imageUrl)}
                >
                  <img src={img.imageUrl} alt={product.name} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-info">
          <span className="category-chip">
            {product.categoryName || "Thức uống đặc biệt"}
          </span>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatCurrency(product.price)}</p>

          <div className="detail-meta">
            <p>
              <strong>Mã món:</strong> #{product.id}
            </p>
            <p>
              <strong>Số lượng phục vụ trong ngày:</strong>{" "}
              {product.quantity > 0 ? `${product.quantity} phần` : "Còn hàng"}
            </p>
            <p>
              <strong>Mô tả:</strong> Pha chế tươi mới theo yêu cầu tại quầy Barista của Coffee Shop.
            </p>
          </div>

          <div className="detail-actions">
            <div className="quantity-control" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className="btn-qty"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <span className="qty-value">{quantity}</span>
              <button
                type="button"
                className="btn-qty"
                onClick={() => setQuantity((q) => q + 1)}
              >
                +
              </button>
            </div>

            <button type="button" className="btn-add-cart" onClick={handleAdd}>
              🛒 Thêm vào giỏ
            </button>
            <button type="button" className="btn-checkout" style={{ width: "auto", padding: "10px 22px" }} onClick={handleBuyNow}>
              Đặt ngay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
