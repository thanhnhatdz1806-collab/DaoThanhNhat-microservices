import { useEffect, useState } from "react";
import { customerService } from "../../services/customerService";
import { customerAddressService } from "../../services/customerAddressService";
import { parseApiError } from "../../utils/errorHelper";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  address: ""
};

const INITIAL_ADDRESS_FORM = {
  recipientName: "",
  phone: "",
  streetAddress: "",
  city: "",
  isDefault: false
};

export default function CustomerManagePage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  // Modal địa chỉ khách hàng
  const [addressCustomer, setAddressCustomer] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState(INITIAL_ADDRESS_FORM);
  const [addressErrorMsg, setAddressErrorMsg] = useState("");
  const [addressFieldErrors, setAddressFieldErrors] = useState({});

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    try {
      setLoading(true);
      setErrorMsg("");
      const data = await customerService.getAll();
      setCustomers(data);
    } catch (err) {
      const parsed = parseApiError(err, "Không thể tải danh sách khách hàng (Customer Service port 8083).");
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

  function handleStartEdit(customer) {
    setEditingId(customer.id);
    setForm({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || ""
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
        await customerService.update(editingId, form);
        setSuccessMsg("Cập nhật thông tin khách hàng thành công!");
      } else {
        await customerService.create(form);
        setSuccessMsg("Thêm khách hàng mới thành công!");
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      await fetchCustomers();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể lưu thông tin khách hàng.");
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(customer) {
    if (!window.confirm(`Bạn có chắc muốn xóa khách hàng "${customer.name}"?`)) {
      return;
    }
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await customerService.delete(customer.id);
      setSuccessMsg(`Đã xóa khách hàng "${customer.name}".`);
      if (editingId === customer.id) handleStartCreate();
      await fetchCustomers();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể xóa khách hàng.");
      setErrorMsg(parsed.message);
    }
  }

  async function openAddressModal(customer) {
    setAddressCustomer(customer);
    setEditingAddressId(null);
    setAddressForm({
      ...INITIAL_ADDRESS_FORM,
      recipientName: customer.name || "",
      phone: customer.phone || ""
    });
    setAddressErrorMsg("");
    setAddressFieldErrors({});
    try {
      const data = await customerAddressService.getByCustomerId(customer.id);
      setAddresses(data);
    } catch (err) {
      const parsed = parseApiError(err, "Không thể tải danh sách địa chỉ.");
      setAddressErrorMsg(parsed.message);
    }
  }

  function handleEditAddress(addr) {
    setEditingAddressId(addr.id);
    setAddressForm({
      recipientName: addr.recipientName || "",
      phone: addr.phone || "",
      streetAddress: addr.streetAddress || "",
      city: addr.city || "",
      isDefault: Boolean(addr.isDefault)
    });
    setAddressErrorMsg("");
    setAddressFieldErrors({});
  }

  async function handleSaveAddress(e) {
    e.preventDefault();
    if (!addressCustomer) return;
    setAddressErrorMsg("");
    setAddressFieldErrors({});

    const payload = {
      customerId: addressCustomer.id,
      ...addressForm
    };

    try {
      if (editingAddressId) {
        await customerAddressService.update(editingAddressId, payload);
      } else {
        await customerAddressService.create(payload);
      }
      setEditingAddressId(null);
      setAddressForm(INITIAL_ADDRESS_FORM);
      const data = await customerAddressService.getByCustomerId(addressCustomer.id);
      setAddresses(data);
    } catch (err) {
      const parsed = parseApiError(err, "Không thể lưu địa chỉ khách hàng.");
      setAddressErrorMsg(parsed.message);
      setAddressFieldErrors(parsed.fieldErrors);
    }
  }

  async function handleDeleteAddress(addressId) {
    if (!addressCustomer) return;
    setAddressErrorMsg("");
    try {
      await customerAddressService.delete(addressId);
      const data = await customerAddressService.getByCustomerId(addressCustomer.id);
      setAddresses(data);
    } catch (err) {
      const parsed = parseApiError(err, "Không thể xóa địa chỉ.");
      setAddressErrorMsg(parsed.message);
    }
  }

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      (c.name || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-crud-page">
      <div className="admin-page-header">
        <div>
          <h2>👥 Quản Lý Khách Hàng & Địa Chỉ</h2>
          <p className="dashboard-subtitle">
            CRUD khách hàng và sổ địa chỉ kết nối Customer Service (port 8083).
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={fetchCustomers}>
          🔄 Tải lại
        </button>
      </div>

      {errorMsg && <div className="alert-error">⚠️ {errorMsg}</div>}
      {successMsg && <div className="alert-success">✅ {successMsg}</div>}

      <div className="admin-split-grid">
        <div className="admin-panel">
          <h3>{editingId ? `✏️ Sửa khách hàng #${editingId}` : "➕ Thêm khách hàng mới"}</h3>
          <form onSubmit={handleSubmit} noValidate className="admin-form">
            <div className="form-group">
              <label htmlFor="cust-name">Họ và tên *</label>
              <input
                id="cust-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nguyễn Văn A"
              />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="cust-email">Email *</label>
              <input
                id="cust-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nguyenvana@gmail.com"
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="cust-phone">Số điện thoại</label>
              <input
                id="cust-phone"
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0901234567"
              />
              {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="cust-addr">Địa chỉ</label>
              <textarea
                id="cust-addr"
                rows={3}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="123 Lê Lợi, Q.1, TP.HCM"
              />
              {fieldErrors.address && <span className="field-error">{fieldErrors.address}</span>}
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
            <h3>Danh sách khách hàng ({filtered.length})</h3>
            <input
              type="text"
              className="search-input"
              placeholder="Tìm tên, email, SĐT..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <p className="muted-text">⏳ Đang tải khách hàng...</p>
          ) : filtered.length === 0 ? (
            <p className="muted-text">Chưa có khách hàng nào.</p>
          ) : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Họ tên</th>
                    <th>Email</th>
                    <th>SĐT</th>
                    <th>Địa chỉ</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((customer) => (
                    <tr key={customer.id}>
                      <td>#{customer.id}</td>
                      <td><strong>{customer.name}</strong></td>
                      <td>{customer.email}</td>
                      <td>{customer.phone || "—"}</td>
                      <td>{customer.address || "—"}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn-edit"
                            onClick={() => handleStartEdit(customer)}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="btn-info"
                            onClick={() => openAddressModal(customer)}
                          >
                            Địa chỉ
                          </button>
                          <button
                            type="button"
                            className="btn-delete"
                            onClick={() => handleDelete(customer)}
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

      {addressCustomer && (
        <div className="modal-backdrop" onClick={() => setAddressCustomer(null)}>
          <div className="modal-box modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>📍 Sổ địa chỉ của: {addressCustomer.name}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setAddressCustomer(null)}
              >
                ✕
              </button>
            </div>

            {addressErrorMsg && <div className="alert-error">⚠️ {addressErrorMsg}</div>}

            <form onSubmit={handleSaveAddress} noValidate className="admin-form">
              <div className="form-row-2">
                <div className="form-group">
                  <label>Tên người nhận *</label>
                  <input
                    type="text"
                    value={addressForm.recipientName}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, recipientName: e.target.value })
                    }
                  />
                  {addressFieldErrors.recipientName && (
                    <span className="field-error">{addressFieldErrors.recipientName}</span>
                  )}
                </div>
                <div className="form-group">
                  <label>Số điện thoại *</label>
                  <input
                    type="text"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                  />
                  {addressFieldErrors.phone && (
                    <span className="field-error">{addressFieldErrors.phone}</span>
                  )}
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Địa chỉ đường phố *</label>
                  <input
                    type="text"
                    value={addressForm.streetAddress}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, streetAddress: e.target.value })
                    }
                  />
                  {addressFieldErrors.streetAddress && (
                    <span className="field-error">{addressFieldErrors.streetAddress}</span>
                  )}
                </div>
                <div className="form-group">
                  <label>Tỉnh / Thành phố</label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-actions">
                <label className="checkbox-inline">
                  <input
                    type="checkbox"
                    checked={addressForm.isDefault}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, isDefault: e.target.checked })
                    }
                  />
                  Đặt làm địa chỉ mặc định
                </label>
                <button type="submit" className="btn-primary">
                  {editingAddressId ? "Cập nhật địa chỉ" : "Thêm địa chỉ"}
                </button>
                {editingAddressId && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setEditingAddressId(null);
                      setAddressForm(INITIAL_ADDRESS_FORM);
                    }}
                  >
                    Hủy
                  </button>
                )}
              </div>
            </form>

            <div className="table-responsive" style={{ marginTop: 16 }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Người nhận</th>
                    <th>SĐT</th>
                    <th>Địa chỉ</th>
                    <th>Thành phố</th>
                    <th>Mặc định</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {addresses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="muted-text">
                        Chưa có địa chỉ nào.
                      </td>
                    </tr>
                  ) : (
                    addresses.map((addr) => (
                      <tr key={addr.id}>
                        <td><strong>{addr.recipientName}</strong></td>
                        <td>{addr.phone}</td>
                        <td>{addr.streetAddress}</td>
                        <td>{addr.city || "—"}</td>
                        <td>{addr.isDefault ? "⭐ Mặc định" : "—"}</td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="btn-edit"
                              onClick={() => handleEditAddress(addr)}
                            >
                              Sửa
                            </button>
                            <button
                              type="button"
                              className="btn-delete"
                              onClick={() => handleDeleteAddress(addr.id)}
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
