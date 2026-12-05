export default function Pagination({
  currentPage,
  totalItems,
  pageSize = 9,
  onPageChange
}) {
  if (!totalItems || totalItems <= 0) {
    return null;
  }

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="pagination-bar">
      <span className="pagination-info">
        Trang {currentPage} / {totalPages} (Tổng {totalItems} sản phẩm)
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          className="page-btn"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          « Trước
        </button>
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            className={`page-btn ${page === currentPage ? "active" : ""}`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        ))}
        <button
          type="button"
          className="page-btn"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Sau »
        </button>
      </div>
    </div>
  );
}
