import { useEffect, useState } from "react";
import { categoryService } from "../../services/categoryService";
import { parseApiError } from "../../utils/errorHelper";

const INITIAL_FORM = {
  name: "",
  description: ""
};

export default function CategoryManagePage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    try {
      setLoading(true);
      setErrorMsg("");
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (err) {
      const parsed = parseApiError(err, "Không thể tải danh sách loại món.");
      setErrorMsg(parsed.message);
    } finally {
      setLoading(false);
    }
  }

  function handleStartCreate() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFieldErrors({});
    setErrorMsg("");
    setSuccessMsg("");
  }

  function handleStartEdit(category) {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      description: category.description || ""
    });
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
      if (editingId) {
        await categoryService.update(editingId, form);
        setSuccessMsg("Cập nhật loại món thành công!");
      } else {
        await categoryService.create(form);
        setSuccessMsg("Thêm loại món mới thành công!");
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      await fetchCategories();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể lưu loại món.");
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`Bạn có chắc muốn xóa loại món "${category.name}"?`)) {
      return;
    }
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await categoryService.delete(category.id);
      setSuccessMsg(`Đã xóa loại món "${category.name}".`);
      if (editingId === category.id) {
        handleStartCreate();
      }
      await fetchCategories();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể xóa loại món.");
      setErrorMsg(parsed.message);
    }
  }

  const filtered = categories.filter((c) =>
    (c.name || "").toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="admin-crud-page">
      <div className="admin-page-header">
        <div>
          <h2>📂 Quản Lý Loại Sản Phẩm</h2>
          <p className="dashboard-subtitle">
            CRUD danh mục đồ uống & bánh ngọt kết nối Menu Service (port 8081).
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={fetchCategories}>
          🔄 Tải lại
        </button>
      </div>

      {errorMsg && <div className="alert-error">⚠️ {errorMsg}</div>}
      {successMsg && <div className="alert-success">✅ {successMsg}</div>}

      <div className="admin-split-grid">
        <div className="admin-panel">
          <h3>{editingId ? `✏️ Sửa loại món #${editingId}` : "➕ Thêm loại món mới"}</h3>
          <form onSubmit={handleSubmit} noValidate className="admin-form">
            <div className="form-group">
              <label htmlFor="cat-name">Tên loại món *</label>
              <input
                id="cat-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ví dụ: Cà phê pha máy, Trà trái cây..."
              />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="cat-desc">Mô tả</label>
              <textarea
                id="cat-desc"
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Mô tả chi tiết loại sản phẩm..."
              />
              {fieldErrors.description && (
                <span className="field-error">{fieldErrors.description}</span>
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
            <h3>Danh sách loại món ({filtered.length})</h3>
            <input
              type="text"
              className="search-input"
              placeholder="Tìm theo tên..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <p className="muted-text">⏳ Đang tải dữ liệu...</p>
          ) : filtered.length === 0 ? (
            <p className="muted-text">Chưa có loại món nào.</p>
          ) : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Tên loại món</th>
                    <th>Mô tả</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((category) => (
                    <tr key={category.id}>
                      <td>#{category.id}</td>
                      <td><strong>{category.name}</strong></td>
                      <td>{category.description || "—"}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn-edit"
                            onClick={() => handleStartEdit(category)}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="btn-delete"
                            onClick={() => handleDelete(category)}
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
          )}
        </div>
      </div>
    </div>
  );
}
