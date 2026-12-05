export function parseApiError(error, fallbackMessage = "Có lỗi xảy ra. Vui lòng thử lại.") {
  if (!error?.response) {
    return {
      message: fallbackMessage,
      fieldErrors: {}
    };
  }

  const data = error.response.data;
  if (!data || typeof data !== "object") {
    return {
      message: fallbackMessage,
      fieldErrors: {}
    };
  }

  return {
    message: data.message || fallbackMessage,
    fieldErrors: data.errors && typeof data.errors === "object" ? data.errors : {}
  };
}

export function formatCurrency(amount) {
  return Number(amount || 0).toLocaleString("vi-VN") + " đ";
}

export function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("vi-VN");
}

export const ORDER_STATUS_META = {
  PENDING: { label: "Chờ xác nhận", className: "status-pending" },
  CONFIRMED: { label: "Đã xác nhận", className: "status-confirmed" },
  PREPARING: { label: "Đang pha chế", className: "status-preparing" },
  COMPLETED: { label: "Hoàn thành", className: "status-completed" },
  CANCELLED: { label: "Đã hủy", className: "status-cancelled" }
};
