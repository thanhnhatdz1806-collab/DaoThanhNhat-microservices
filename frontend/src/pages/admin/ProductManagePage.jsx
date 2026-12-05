import { useEffect, useRef, useState } from "react";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { productImageService } from "../../services/productImageService";
import { formatCurrency, parseApiError } from "../../utils/errorHelper";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 10;

const INITIAL_FORM = {
  name: "",
  price: "",
  quantity: "10",
  categoryId: "",
  imageUrl: ""
};

export default function ProductManagePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCategoryId, setFilterCategoryId] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInputRef = useRef(null);

  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  // Modal quản lý nhiều hình ảnh cho sản phẩm
  const [imageModalProduct, setImageModalProduct] = useState(null);
  const [productImages, setProductImages] = useState([]);
  const [modalImageFile, setModalImageFile] = useState(null);
  const [modalPreviewUrl, setModalPreviewUrl] = useState("");
  const [uploadingModalImage, setUploadingModalImage] = useState(false);
  const modalFileInputRef = useRef(null);
  const [imageErrorMsg, setImageErrorMsg] = useState("");

  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (modalPreviewUrl) URL.revokeObjectURL(modalPreviewUrl);
    };
  }, [modalPreviewUrl]);

  async function loadInitial() {
    setLoading(true);
    setErrorMsg("");
    try {
      const [prodData, catData] = await Promise.all([
        productService.getAll(),
        categoryService.getAll()
      ]);
      setProducts(prodData);
      setCategories(catData);
    } catch (err) {
      const parsed = parseApiError(err, "Không thể tải danh sách thực đơn.");
      setErrorMsg(parsed.message);
    } finally {
      setLoading(false);
    }
  }

  function clearSelectedFile() {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleStartCreate() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    clearSelectedFile();
    setFieldErrors({});
    setErrorMsg("");
    setSuccessMsg("");
  }

  function handleStartEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      price: product.price !== null && product.price !== undefined ? String(product.price) : "",
      quantity: product.quantity !== null && product.quantity !== undefined ? String(product.quantity) : "0",
      categoryId: product.categoryId ? String(product.categoryId) : "",
      imageUrl: product.imageUrl || ""
    });
    clearSelectedFile();
    setFieldErrors({});
    setErrorMsg("");
    setSuccessMsg("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setFieldErrors({});
    setSuccessMsg("");

    try {
      let finalImageUrl = form.imageUrl || null;
      if (selectedFile) {
        const uploaded = await productService.uploadImage(selectedFile);
        finalImageUrl = uploaded.imageUrl;
      }

      const payload = {
        name: form.name,
        price: form.price === "" ? null : Number(form.price),
        quantity: form.quantity === "" ? 0 : Number(form.quantity),
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        imageUrl: finalImageUrl
      };

      if (editingId) {
        await productService.update(editingId, payload);
        setSuccessMsg("Cập nhật món thành công!");
      } else {
        await productService.create(payload);
        setSuccessMsg("Thêm món mới vào thực đơn thành công!");
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      clearSelectedFile();
      await loadInitial();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể lưu thông tin món.");
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Bạn có chắc muốn xóa món "${product.name}"?`)) {
      return;
    }
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await productService.delete(product.id);
      setSuccessMsg(`Đã xóa món "${product.name}".`);
      if (editingId === product.id) {
        handleStartCreate();
      }
      await loadInitial();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể xóa món.");
      setErrorMsg(parsed.message);
    }
  }

  async function openImageModal(product) {
    setImageModalProduct(product);
    setModalImageFile(null);
    if (modalPreviewUrl) {
      URL.revokeObjectURL(modalPreviewUrl);
      setModalPreviewUrl("");
    }
    if (modalFileInputRef.current) {
      modalFileInputRef.current.value = "";
    }
    setImageErrorMsg("");
    try {
      const imgs = await productImageService.getByProductId(product.id);
      setProductImages(imgs);
    } catch (err) {
      const parsed = parseApiError(err, "Không thể tải danh sách hình ảnh.");
      setImageErrorMsg(parsed.message);
    }
  }

  function handleModalFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (modalPreviewUrl) URL.revokeObjectURL(modalPreviewUrl);
    setModalImageFile(file);
    setModalPreviewUrl(URL.createObjectURL(file));
  }

  async function handleAddImage(e) {
    e.preventDefault();
    if (!imageModalProduct) return;
    if (!modalImageFile) {
      setImageErrorMsg("Vui lòng chọn tệp ảnh từ máy tính.");
      return;
    }

    setUploadingModalImage(true);
    setImageErrorMsg("");
    try {
      const uploaded = await productService.uploadImage(modalImageFile);
      await productImageService.create({
        imageUrl: uploaded.imageUrl,
        productId: imageModalProduct.id
      });
      setModalImageFile(null);
      if (modalPreviewUrl) {
        URL.revokeObjectURL(modalPreviewUrl);
        setModalPreviewUrl("");
      }
      if (modalFileInputRef.current) {
        modalFileInputRef.current.value = "";
      }
      const imgs = await productImageService.getByProductId(imageModalProduct.id);
      setProductImages(imgs);
      await loadInitial();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể thêm hình ảnh.");
      setImageErrorMsg(parsed.message);
    } finally {
      setUploadingModalImage(false);
    }
  }

  async function handleDeleteImage(imageId) {
    if (!imageModalProduct) return;
    setImageErrorMsg("");
    try {
      await productImageService.delete(imageId);
      const imgs = await productImageService.getByProductId(imageModalProduct.id);
      setProductImages(imgs);
      await loadInitial();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể xóa hình ảnh.");
      setImageErrorMsg(parsed.message);
    }
  }

  const filteredProducts = products.filter((p) => {
    const matchSearch = (p.name || "").toLowerCase().includes(search.trim().toLowerCase());
    const matchCat =
      filterCategoryId === "ALL" || String(p.categoryId) === String(filterCategoryId);
    return matchSearch && matchCat;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const activePreview = previewUrl || form.imageUrl;

  return (
    <div className="admin-crud-page">
      <div className="admin-page-header">
        <div>
          <h2>☕ Quản Lý Thực Đơn & Hình Ảnh</h2>
          <p className="dashboard-subtitle">
            CRUD sản phẩm và quản lý hình ảnh kết nối Menu Service (port 8081).
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={loadInitial}>
          🔄 Tải lại
        </button>
      </div>

      {errorMsg && <div className="alert-error">⚠️ {errorMsg}</div>}
      {successMsg && <div className="alert-success">✅ {successMsg}</div>}

      <div className="admin-split-grid">
        <div className="admin-panel">
          <h3>{editingId ? `✏️ Sửa món #${editingId}` : "➕ Thêm món mới"}</h3>
          <form onSubmit={handleSubmit} noValidate className="admin-form">
            <div className="form-group">
              <label htmlFor="prod-name">Tên món *</label>
              <input
                id="prod-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ví dụ: Trà Đào Cam Sả"
              />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="prod-price">Đơn giá (VNĐ) *</label>
                <input
                  id="prod-price"
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="35000"
                />
                {fieldErrors.price && <span className="field-error">{fieldErrors.price}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="prod-qty">Số lượng tồn</label>
                <input
                  id="prod-qty"
                  type="number"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  placeholder="20"
                />
                {fieldErrors.quantity && (
                  <span className="field-error">{fieldErrors.quantity}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="prod-cat">Loại món</label>
              <select
                id="prod-cat"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                <option value="">-- Chọn loại món --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {fieldErrors.categoryId && (
                <span className="field-error">{fieldErrors.categoryId}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="prod-img-file">Hình ảnh món (chọn từ máy tính)</label>
              <input
                ref={fileInputRef}
                id="prod-img-file"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="file-input"
              />
              {selectedFile && (
                <span className="muted-small">Đã chọn: {selectedFile.name}</span>
              )}
              {activePreview && (
                <div className="upload-preview-box">
                  <img src={activePreview} alt="Xem trước ảnh món" className="upload-preview-img" />
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => {
                      clearSelectedFile();
                      setForm({ ...form, imageUrl: "" });
                    }}
                  >
                    Xóa ảnh
                  </button>
                </div>
              )}
              {fieldErrors.imageUrl && (
                <span className="field-error">{fieldErrors.imageUrl}</span>
              )}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? "Đang lưu..." : editingId ? "Lưu cập nhật" : "Thêm mới"}
              </button>
              {editingId && (
                <button type="button" className="btn-secondary" onClick={handleStartCreate}>
                  Hủy sửa
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="admin-panel">
          <div className="panel-header">
            <h3>Danh sách món ({filteredProducts.length})</h3>
            <div className="filter-bar">
              <select
                className="filter-select"
                value={filterCategoryId}
                onChange={(e) => {
                  setFilterCategoryId(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="ALL">Tất cả loại món</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                className="search-input"
                placeholder="Tìm tên món..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>

          {loading ? (
            <p className="muted-text">⏳ Đang tải thực đơn...</p>
          ) : filteredProducts.length === 0 ? (
            <p className="muted-text">Không có món nào phù hợp.</p>
          ) : (
            <>
              <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Ảnh</th>
                    <th>Tên món</th>
                    <th>Loại</th>
                    <th>Giá</th>
                    <th>Tồn</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedProducts.map((product) => (
                    <tr key={product.id}>
                      <td>#{product.id}</td>
                      <td>
                        <img
                          src={
                            product.imageUrl ||
                            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200"
                          }
                          alt={product.name}
                          className="table-thumb"
                        />
                      </td>
                      <td><strong>{product.name}</strong></td>
                      <td>
                        <span className="category-chip">
                          {product.categoryName || "Chưa phân loại"}
                        </span>
                      </td>
                      <td className="price-cell">{formatCurrency(product.price)}</td>
                      <td>{product.quantity ?? 0}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn-edit"
                            onClick={() => handleStartEdit(product)}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="btn-info"
                            onClick={() => openImageModal(product)}
                          >
                            Ảnh
                          </button>
                          <button
                            type="button"
                            className="btn-delete"
                            onClick={() => handleDelete(product)}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
      </div>

      {imageModalProduct && (
        <div className="modal-backdrop" onClick={() => setImageModalProduct(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🖼️ Hình ảnh của: {imageModalProduct.name}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setImageModalProduct(null)}
              >
                ✕
              </button>
            </div>

            {imageErrorMsg && <div className="alert-error">⚠️ {imageErrorMsg}</div>}

            <form onSubmit={handleAddImage} noValidate className="admin-form" style={{ marginBottom: 16 }}>
              <div className="form-group">
                <label htmlFor="modal-img-file">Chọn ảnh từ máy tính</label>
                <input
                  ref={modalFileInputRef}
                  id="modal-img-file"
                  type="file"
                  accept="image/*"
                  onChange={handleModalFileChange}
                  className="file-input"
                />
              </div>
              {modalPreviewUrl && (
                <div className="upload-preview-box">
                  <img src={modalPreviewUrl} alt="Xem trước ảnh" className="upload-preview-img" />
                </div>
              )}
              <div>
                <button type="submit" className="btn-primary" disabled={uploadingModalImage}>
                  {uploadingModalImage ? "Đang tải lên..." : "Tải ảnh lên"}
                </button>
              </div>
            </form>

            <div className="image-gallery-list">
              {productImages.length === 0 ? (
                <p className="muted-text">Chưa có hình ảnh nào trong bảng product_images.</p>
              ) : (
                productImages.map((img) => (
                  <div key={img.id} className="image-gallery-item">
                    <img src={img.imageUrl} alt={imageModalProduct.name} />
                    <div className="image-gallery-meta">
                      <span className="muted-text">ID #{img.id}</span>
                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => handleDeleteImage(img.id)}
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
