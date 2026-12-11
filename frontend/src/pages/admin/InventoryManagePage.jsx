import { useEffect, useState } from "react";
import { inventoryService } from "../../services/inventoryService";
import { productService } from "../../services/productService";
import { formatDateTime, parseApiError } from "../../utils/errorHelper";

const INITIAL_INGREDIENT_FORM = {
  name: "",
  unit: "",
  quantity: "",
  minThreshold: "100"
};

const INITIAL_RECIPE_FORM = {
  productId: "",
  ingredientId: "",
  amountRequired: ""
};

export default function InventoryManagePage() {
  const [activeTab, setActiveTab] = useState("ingredients");

  const [ingredients, setIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form nguyên vật liệu
  const [editingIngId, setEditingIngId] = useState(null);
  const [ingForm, setIngForm] = useState(INITIAL_INGREDIENT_FORM);
  const [ingFieldErrors, setIngFieldErrors] = useState({});
  const [savingIng, setSavingIng] = useState(false);
  const [ingSearch, setIngSearch] = useState("");
  const [onlyLowStock, setOnlyLowStock] = useState(false);

  // Form công thức pha chế
  const [editingRecipeId, setEditingRecipeId] = useState(null);
  const [recipeForm, setRecipeForm] = useState(INITIAL_RECIPE_FORM);
  const [recipeFieldErrors, setRecipeFieldErrors] = useState({});
  const [savingRecipe, setSavingRecipe] = useState(false);
  const [filterProductId, setFilterProductId] = useState("ALL");

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    setErrorMsg("");
    try {
      const [ingData, recipeData, txData, prodData] = await Promise.all([
        inventoryService.getAllIngredients(),
        inventoryService.getAllRecipes(),
        inventoryService.getAllTransactions(),
        productService.getAll().catch(() => [])
      ]);
      setIngredients(ingData);
      setRecipes(recipeData);
      setTransactions(txData);
      setProducts(prodData);
    } catch (err) {
      const parsed = parseApiError(
        err,
        "Không thể tải dữ liệu kho (kiểm tra Inventory Service port 8084)."
      );
      setErrorMsg(parsed.message);
    } finally {
      setLoading(false);
    }
  }

  // ===== Nguyên vật liệu CRUD =====
  function resetIngForm() {
    setEditingIngId(null);
    setIngForm(INITIAL_INGREDIENT_FORM);
    setIngFieldErrors({});
  }

  function startEditIngredient(item) {
    setEditingIngId(item.id);
    setIngForm({
      name: item.name || "",
      unit: item.unit || "",
      quantity: item.quantity !== null && item.quantity !== undefined ? String(item.quantity) : "",
      minThreshold:
        item.minThreshold !== null && item.minThreshold !== undefined
          ? String(item.minThreshold)
          : "100"
    });
    setIngFieldErrors({});
    setErrorMsg("");
    setSuccessMsg("");
  }

  async function handleSubmitIngredient(e) {
    e.preventDefault();
    setSavingIng(true);
    setErrorMsg("");
    setSuccessMsg("");
    setIngFieldErrors({});

    const payload = {
      name: ingForm.name,
      unit: ingForm.unit,
      quantity: ingForm.quantity === "" ? null : Number(ingForm.quantity),
      minThreshold: ingForm.minThreshold === "" ? 100 : Number(ingForm.minThreshold)
    };

    try {
      if (editingIngId) {
        await inventoryService.updateIngredient(editingIngId, payload);
        setSuccessMsg("Cập nhật nguyên vật liệu thành công!");
      } else {
        await inventoryService.createIngredient(payload);
        setSuccessMsg("Thêm nguyên vật liệu mới thành công!");
      }
      resetIngForm();
      await loadAll();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể lưu nguyên vật liệu.");
      setErrorMsg(parsed.message);
      setIngFieldErrors(parsed.fieldErrors);
    } finally {
      setSavingIng(false);
    }
  }

  async function handleDeleteIngredient(item) {
    if (!window.confirm(`Bạn có chắc muốn xóa nguyên vật liệu "${item.name}"?`)) {
      return;
    }
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await inventoryService.deleteIngredient(item.id);
      setSuccessMsg(`Đã xóa nguyên vật liệu "${item.name}".`);
      if (editingIngId === item.id) resetIngForm();
      await loadAll();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể xóa nguyên vật liệu.");
      setErrorMsg(parsed.message);
    }
  }

  // ===== Công thức pha chế CRUD =====
  function resetRecipeForm() {
    setEditingRecipeId(null);
    setRecipeForm(INITIAL_RECIPE_FORM);
    setRecipeFieldErrors({});
  }

  function startEditRecipe(recipe) {
    setEditingRecipeId(recipe.id);
    setRecipeForm({
      productId: recipe.productId ? String(recipe.productId) : "",
      ingredientId: recipe.ingredientId ? String(recipe.ingredientId) : "",
      amountRequired: recipe.amountRequired ? String(recipe.amountRequired) : ""
    });
    setRecipeFieldErrors({});
    setErrorMsg("");
    setSuccessMsg("");
  }

  async function handleSubmitRecipe(e) {
    e.preventDefault();
    setSavingRecipe(true);
    setErrorMsg("");
    setSuccessMsg("");
    setRecipeFieldErrors({});

    const payload = {
      productId: recipeForm.productId ? Number(recipeForm.productId) : null,
      ingredientId: recipeForm.ingredientId ? Number(recipeForm.ingredientId) : null,
      amountRequired: recipeForm.amountRequired === "" ? null : Number(recipeForm.amountRequired)
    };

    try {
      if (editingRecipeId) {
        await inventoryService.updateRecipe(editingRecipeId, payload);
        setSuccessMsg("Cập nhật định lượng công thức thành công!");
      } else {
        await inventoryService.createRecipe(payload);
        setSuccessMsg("Thêm định lượng công thức thành công!");
      }
      resetRecipeForm();
      await loadAll();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể lưu công thức pha chế.");
      setErrorMsg(parsed.message);
      setRecipeFieldErrors(parsed.fieldErrors);
    } finally {
      setSavingRecipe(false);
    }
  }

  async function handleDeleteRecipe(recipe) {
    if (!window.confirm("Bạn có chắc muốn xóa định lượng công thức này?")) {
      return;
    }
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await inventoryService.deleteRecipe(recipe.id);
      setSuccessMsg("Đã xóa định lượng công thức.");
      if (editingRecipeId === recipe.id) resetRecipeForm();
      await loadAll();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể xóa định lượng công thức.");
      setErrorMsg(parsed.message);
    }
  }

  const productsMap = {};
  products.forEach((p) => {
    productsMap[p.id] = p;
  });

  const filteredIngredients = ingredients.filter((item) => {
    const matchSearch = (item.name || "").toLowerCase().includes(ingSearch.trim().toLowerCase());
    const matchLow = !onlyLowStock || item.lowStock;
    return matchSearch && matchLow;
  });

  const filteredRecipes = recipes.filter(
    (r) => filterProductId === "ALL" || String(r.productId) === String(filterProductId)
  );

  const lowStockCount = ingredients.filter((i) => i.lowStock).length;

  return (
    <div className="admin-crud-page">
      <div className="admin-page-header">
        <div>
          <h2>📦 Quản Lý Kho Nguyên Vật Liệu</h2>
          <p className="dashboard-subtitle">
            Theo dõi tồn kho, công thức pha chế và lịch sử trừ kho tự động qua RabbitMQ (Inventory Service port 8084).
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={loadAll} disabled={loading}>
          {loading ? "Đang tải..." : "🔄 Làm mới"}
        </button>
      </div>

      {errorMsg && <div className="alert-error">⚠️ {errorMsg}</div>}
      {successMsg && <div className="alert-success">✅ {successMsg}</div>}

      <div className="filter-tabs">
        <button
          type="button"
          className={`filter-tab ${activeTab === "ingredients" ? "active" : ""}`}
          onClick={() => setActiveTab("ingredients")}
        >
          🧂 Nguyên vật liệu ({ingredients.length})
          {lowStockCount > 0 ? ` • ${lowStockCount} sắp hết` : ""}
        </button>
        <button
          type="button"
          className={`filter-tab ${activeTab === "recipes" ? "active" : ""}`}
          onClick={() => setActiveTab("recipes")}
        >
          📋 Công thức pha chế ({recipes.length})
        </button>
        <button
          type="button"
          className={`filter-tab ${activeTab === "transactions" ? "active" : ""}`}
          onClick={() => setActiveTab("transactions")}
        >
          🧾 Lịch sử xuất kho ({transactions.length})
        </button>
      </div>

      {activeTab === "ingredients" && (
        <div className="admin-split-grid">
          <div className="admin-panel">
            <h3>{editingIngId ? `✏️ Sửa nguyên vật liệu #${editingIngId}` : "➕ Nhập nguyên vật liệu mới"}</h3>
            <form onSubmit={handleSubmitIngredient} noValidate className="admin-form">
              <div className="form-group">
                <label htmlFor="ing-name">Tên nguyên vật liệu *</label>
                <input
                  id="ing-name"
                  type="text"
                  value={ingForm.name}
                  onChange={(e) => setIngForm({ ...ingForm, name: e.target.value })}
                  placeholder="Ví dụ: Hạt cà phê Robusta"
                />
                {ingFieldErrors.name && <span className="field-error">{ingFieldErrors.name}</span>}
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="ing-unit">Đơn vị tính *</label>
                  <input
                    id="ing-unit"
                    type="text"
                    value={ingForm.unit}
                    onChange={(e) => setIngForm({ ...ingForm, unit: e.target.value })}
                    placeholder="gram, ml, cái..."
                  />
                  {ingFieldErrors.unit && <span className="field-error">{ingFieldErrors.unit}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="ing-qty">Số lượng tồn *</label>
                  <input
                    id="ing-qty"
                    type="number"
                    value={ingForm.quantity}
                    onChange={(e) => setIngForm({ ...ingForm, quantity: e.target.value })}
                    placeholder="5000"
                  />
                  {ingFieldErrors.quantity && (
                    <span className="field-error">{ingFieldErrors.quantity}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="ing-min">Ngưỡng cảnh báo sắp hết</label>
                <input
                  id="ing-min"
                  type="number"
                  value={ingForm.minThreshold}
                  onChange={(e) => setIngForm({ ...ingForm, minThreshold: e.target.value })}
                  placeholder="300"
                />
                {ingFieldErrors.minThreshold && (
                  <span className="field-error">{ingFieldErrors.minThreshold}</span>
                )}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={savingIng}>
                  {savingIng ? "Đang lưu..." : editingIngId ? "Lưu cập nhật" : "Thêm mới"}
                </button>
                {editingIngId && (
                  <button type="button" className="btn-secondary" onClick={resetIngForm}>
                    Hủy sửa
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="admin-panel">
            <div className="panel-header">
              <h3>Tồn kho nguyên vật liệu ({filteredIngredients.length})</h3>
              <div className="filter-bar">
                <label className="checkbox-inline">
                  <input
                    type="checkbox"
                    checked={onlyLowStock}
                    onChange={(e) => setOnlyLowStock(e.target.checked)}
                  />
                  Chỉ xem sắp hết
                </label>
                <input
                  type="text"
                  className="search-input"
                  placeholder="Tìm nguyên vật liệu..."
                  value={ingSearch}
                  onChange={(e) => setIngSearch(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <p className="muted-text">⏳ Đang tải dữ liệu kho...</p>
            ) : filteredIngredients.length === 0 ? (
              <p className="muted-text">Không có nguyên vật liệu nào.</p>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nguyên vật liệu</th>
                      <th>Tồn kho</th>
                      <th>Ngưỡng</th>
                      <th>Trạng thái</th>
                      <th>Cập nhật</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIngredients.map((item) => (
                      <tr key={item.id}>
                        <td>#{item.id}</td>
                        <td><strong>{item.name}</strong></td>
                        <td className="price-cell">
                          {item.quantity} {item.unit}
                        </td>
                        <td>
                          {item.minThreshold} {item.unit}
                        </td>
                        <td>
                          <span
                            className={`status-pill ${
                              item.lowStock ? "status-cancelled" : "status-completed"
                            }`}
                          >
                            {item.lowStock ? "Sắp hết" : "Đủ hàng"}
                          </span>
                        </td>
                        <td>{formatDateTime(item.updatedAt)}</td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="btn-edit"
                              onClick={() => startEditIngredient(item)}
                            >
                              Sửa
                            </button>
                            <button
                              type="button"
                              className="btn-delete"
                              onClick={() => handleDeleteIngredient(item)}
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
      )}

      {activeTab === "recipes" && (
        <div className="admin-split-grid">
          <div className="admin-panel">
            <h3>{editingRecipeId ? `✏️ Sửa định lượng #${editingRecipeId}` : "➕ Thêm định lượng pha chế"}</h3>
            <form onSubmit={handleSubmitRecipe} noValidate className="admin-form">
              <div className="form-group">
                <label htmlFor="rec-prod">Món thực đơn *</label>
                {products.length > 0 ? (
                  <select
                    id="rec-prod"
                    value={recipeForm.productId}
                    onChange={(e) => setRecipeForm({ ...recipeForm, productId: e.target.value })}
                  >
                    <option value="">-- Chọn món --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        #{p.id} - {p.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="rec-prod"
                    type="number"
                    value={recipeForm.productId}
                    onChange={(e) => setRecipeForm({ ...recipeForm, productId: e.target.value })}
                    placeholder="Nhập Product ID"
                  />
                )}
                {recipeFieldErrors.productId && (
                  <span className="field-error">{recipeFieldErrors.productId}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="rec-ing">Nguyên vật liệu *</label>
                <select
                  id="rec-ing"
                  value={recipeForm.ingredientId}
                  onChange={(e) => setRecipeForm({ ...recipeForm, ingredientId: e.target.value })}
                >
                  <option value="">-- Chọn nguyên vật liệu --</option>
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id}>
                      {ing.name} ({ing.unit})
                    </option>
                  ))}
                </select>
                {recipeFieldErrors.ingredientId && (
                  <span className="field-error">{recipeFieldErrors.ingredientId}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="rec-amt">Định lượng cho 1 phần *</label>
                <input
                  id="rec-amt"
                  type="number"
                  value={recipeForm.amountRequired}
                  onChange={(e) => setRecipeForm({ ...recipeForm, amountRequired: e.target.value })}
                  placeholder="Ví dụ: 25"
                />
                {recipeFieldErrors.amountRequired && (
                  <span className="field-error">{recipeFieldErrors.amountRequired}</span>
                )}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={savingRecipe}>
                  {savingRecipe ? "Đang lưu..." : editingRecipeId ? "Lưu cập nhật" : "Thêm công thức"}
                </button>
                {editingRecipeId && (
                  <button type="button" className="btn-secondary" onClick={resetRecipeForm}>
                    Hủy sửa
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="admin-panel">
            <div className="panel-header">
              <h3>Định lượng theo món ({filteredRecipes.length})</h3>
              {products.length > 0 && (
                <select
                  className="filter-select"
                  value={filterProductId}
                  onChange={(e) => setFilterProductId(e.target.value)}
                >
                  <option value="ALL">Tất cả món</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.id} - {p.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {filteredRecipes.length === 0 ? (
              <p className="muted-text">Chưa có công thức nào.</p>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Món</th>
                      <th>Nguyên vật liệu</th>
                      <th>Định lượng / 1 phần</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecipes.map((r) => (
                      <tr key={r.id}>
                        <td>#{r.id}</td>
                        <td>
                          <strong>
                            {productsMap[r.productId]?.name || `Sản phẩm #${r.productId}`}
                          </strong>
                        </td>
                        <td>{r.ingredientName}</td>
                        <td className="price-cell">
                          {r.amountRequired} {r.unit}
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="btn-edit"
                              onClick={() => startEditRecipe(r)}
                            >
                              Sửa
                            </button>
                            <button
                              type="button"
                              className="btn-delete"
                              onClick={() => handleDeleteRecipe(r)}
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
      )}

      {activeTab === "transactions" && (
        <div className="admin-panel">
          <div className="panel-header">
            <h3>🧾 Lịch sử xuất nguyên vật liệu tự động ({transactions.length})</h3>
          </div>
          {transactions.length === 0 ? (
            <p className="muted-text">
              Chưa có giao dịch xuất kho nào. Hãy đặt một đơn hàng để xem RabbitMQ tự động trừ kho.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Đơn hàng</th>
                    <th>Nguyên vật liệu</th>
                    <th>Thay đổi</th>
                    <th>Tồn sau xuất</th>
                    <th>Ghi chú</th>
                    <th>Thời gian</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>#{tx.id}</td>
                      <td><strong>ĐH #{tx.orderId}</strong></td>
                      <td>{tx.ingredientName}</td>
                      <td>
                        <span className="status-pill status-cancelled">{tx.changeAmount}</span>
                      </td>
                      <td><strong>{tx.remainingQuantity}</strong></td>
                      <td>{tx.note}</td>
                      <td>{formatDateTime(tx.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
