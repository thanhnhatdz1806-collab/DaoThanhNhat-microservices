import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { orderService } from "../../services/orderService";
import { useCart } from "../../context/useCart";
import { parseApiError } from "../../utils/errorHelper";
import ProductCard from "../../components/ProductCard";
import Cart from "../../components/Cart";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 10;

export default function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const {
    items: selectedProducts,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart
  } = useCart();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setFetching(true);
      setErrorMsg("");
      const [prodData, catRes] = await Promise.all([
        productService.getAll(),
        categoryService.getAll().catch(() => [])
      ]);
      setProducts(prodData);
      setCategories(catRes);
    } catch (err) {
      console.error("Lỗi khi tải sản phẩm:", err);
      setErrorMsg("Không thể tải danh sách món. Vui lòng kiểm tra Menu Service (port 8081).");
    } finally {
      setFetching(false);
    }
  }

  async function handleCreateOrder() {
    if (selectedProducts.length === 0) {
      alert("Vui lòng chọn sản phẩm!");
      return;
    }

    const orderData = {
      items: selectedProducts.map((product) => ({
        productId: product.id,
        quantity: Number(product.quantity)
      }))
    };

    try {
      setLoading(true);
      const result = await orderService.create(orderData);
      clearCart();
      navigate("/order-success", { state: { order: result } });
    } catch (error) {
      const parsed = parseApiError(error, "Không thể đặt hàng! Vui lòng thử lại.");
      alert(parsed.message);
    } finally {
      setLoading(false);
    }
  }

  const filteredProducts = products.filter((p) => {
    const matchCategory =
      selectedCategoryId === "ALL" ||
      String(p.categoryId) === String(selectedCategoryId);
    const matchSearch = (p.name || "")
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchCategory && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="product-list-page">
      <div className="products-container">
        <div className="page-header">
          <div>
            <h2>📋 Thực Đơn Quán Cà Phê</h2>
            <p>Chọn các món đồ uống và bánh ngọt yêu thích của bạn</p>
          </div>
          <input
            type="text"
            className="search-input"
            placeholder="🔍 Tìm món..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        {categories.length > 0 && (
          <div className="category-filter-bar">
            <button
              type="button"
              className={`filter-tab ${selectedCategoryId === "ALL" ? "active" : ""}`}
              onClick={() => {
                setSelectedCategoryId("ALL");
                setCurrentPage(1);
              }}
            >
              Tất cả ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`filter-tab ${
                  String(selectedCategoryId) === String(cat.id) ? "active" : ""
                }`}
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  setCurrentPage(1);
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {fetching ? (
          <div className="loading-state">
            <p>⏳ Đang tải thực đơn...</p>
          </div>
        ) : errorMsg ? (
          <div className="error-state">
            <p>{errorMsg}</p>
            <button type="button" className="btn-retry" onClick={fetchData}>
              Thử lại
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <p>Không tìm thấy món nào phù hợp.</p>
          </div>
        ) : (
          <>
            <div className="products-grid">
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
            <Pagination
              currentPage={safePage}
              totalItems={filteredProducts.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>

      <div className="cart-container">
        <Cart
          items={selectedProducts}
          onUpdateQuantity={updateQuantity}
          onRemoveItem={removeItem}
          onCheckout={handleCreateOrder}
          loading={loading}
        />
      </div>
    </div>
  );
}
