import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import useDebounce from '../hooks/useDebounce.js';
import useProductSearch from '../hooks/useProductSearch.js';
import { useToast } from '../context/ToastContext.jsx';

function readPage(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');
  const setToast = useToast();

  const urlQuery = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const rawPage = searchParams.get('page');
  const page = readPage(rawPage);
  const [searchInput, setSearchInput] = useState(urlQuery);
  const [lastCommittedQuery, setLastCommittedQuery] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchInput, 300);
  const { data: products, total, loading, error, refetch } = useProductSearch({
    q: urlQuery.trim(),
    category,
    status,
    page,
  });
  const pageCount = Math.max(1, Math.ceil(total / 12));

  useEffect(() => {
    if (urlQuery === lastCommittedQuery) return;
    setLastCommittedQuery(urlQuery);
    setSearchInput(urlQuery);
  }, [urlQuery, lastCommittedQuery]);

  useEffect(() => {
    if (urlQuery !== lastCommittedQuery) return;
    if (debouncedSearch !== searchInput) return;
    const trimmed = debouncedSearch.trim();
    if (trimmed === urlQuery.trim()) return;
    setLastCommittedQuery(trimmed);
    updateSearch('q', trimmed);
  }, [debouncedSearch, searchInput, urlQuery, lastCommittedQuery]);

  useEffect(() => {
    const controller = new AbortController();
    api.get('/categories', { signal: controller.signal })
      .then((response) => setCategories(response.data))
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setCategoryError(requestError.response?.data?.message || 'Không thể tải danh mục.');
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (rawPage !== null && String(page) !== rawPage) {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        if (page <= 1) next.delete('page');
        else next.set('page', String(page));
        return next;
      }, { replace: true });
      return;
    }
    if (!loading && !error && page > pageCount) {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        next.set('page', String(pageCount));
        return next;
      }, { replace: true });
    }
  }, [rawPage, loading, error, page, pageCount, setSearchParams]);

  function updateSearch(key, value) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'page') next.delete('page');
      return next;
    });
  }

  function handleSearchChange(event) {
    setSearchInput(event.target.value);
  }

  async function confirmDelete() {
    if (!productToDelete || deleting) return;
    setDeleting(true);
    setActionError('');
    try {
      await api.delete(`/products/${productToDelete.id}`);
      setProductToDelete(null);
      setToast('Đã xoá sản phẩm');
      refetch();
    } catch (requestError) {
      setActionError(requestError.response?.data?.message || 'Không thể xoá sản phẩm. Vui lòng thử lại.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">KHO HÀNG</p>
          <h1>Sản phẩm</h1>
          <p className="page-description">Quản lý danh sách sản phẩm trong cửa hàng.</p>
        </div>
        <Link className="button button-primary" data-testid="add-button" to="/products/new">
          <span aria-hidden="true">＋</span> Thêm sản phẩm
        </Link>
      </div>

      <div className="filter-panel">
        <label className="search-field">
          <span className="sr-only">Tìm theo tên hoặc SKU</span>
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            data-testid="search-input"
            type="search"
            value={searchInput}
            onChange={handleSearchChange}
            placeholder="Tìm theo tên hoặc SKU..."
          />
        </label>
        <label className="select-field">
          <span className="sr-only">Lọc theo danh mục</span>
          <select
            data-testid="category-filter"
            value={category}
            onChange={(event) => updateSearch('category', event.target.value)}
          >
            <option value="">Tất cả</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="select-field">
          <span className="sr-only">Lọc theo trạng thái</span>
          <select
            data-testid="status-filter"
            value={status}
            onChange={(event) => updateSearch('status', event.target.value)}
          >
            <option value="">Tất cả</option>
            <option value="active">Đang kinh doanh</option>
            <option value="inactive">Ngừng kinh doanh</option>
          </select>
        </label>
      </div>

      {categoryError && <p className="inline-error" role="alert">{categoryError}</p>}
      {actionError && <p className="inline-error" role="alert">{actionError}</p>}

      <div className="list-panel">
        <div className="list-panel-heading">
          <h2>Danh sách sản phẩm</h2>
          <span className="result-count">{total} sản phẩm</span>
        </div>
        {loading ? (
          <div className="state-message" data-testid="loading" role="status">
            <span className="spinner" aria-hidden="true" /> Đang tải sản phẩm...
          </div>
        ) : error ? (
          <div className="state-message error-state" data-testid="error-message" role="alert">
            <p>{error}</p>
            <button className="button button-secondary" data-testid="retry-button" onClick={refetch} type="button">
              Thử lại
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="state-message" data-testid="empty-state">
            <span className="empty-icon" aria-hidden="true">□</span>
            <strong>Chưa có sản phẩm phù hợp</strong>
            <span>Thử thay đổi từ khoá hoặc bộ lọc của bạn.</span>
          </div>
        ) : (
          <ProductTable products={products} categories={categories} onDelete={setProductToDelete} />
        )}
      </div>

      <nav className="pagination" data-testid="pagination" aria-label="Phân trang sản phẩm">
        <button
          className="button button-secondary"
          data-testid="page-prev"
          disabled={page <= 1 || loading}
          onClick={() => updateSearch('page', String(page - 1))}
          type="button"
        >
          ← Trước
        </button>
        <span className="page-indicator">
          Trang <span data-testid="page-current"><strong>{page}</strong> / {pageCount}</span>
        </span>
        <button
          className="button button-secondary"
          data-testid="page-next"
          disabled={page >= pageCount || loading}
          onClick={() => updateSearch('page', String(page + 1))}
          type="button"
        >
          Sau →
        </button>
      </nav>

      {productToDelete && (
        <div className="dialog-backdrop" role="presentation">
          <section className="confirm-dialog" data-testid="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <span className="dialog-icon" aria-hidden="true">!</span>
            <h2 id="delete-title">Xoá sản phẩm?</h2>
            <p>Bạn có chắc muốn xoá <strong>{productToDelete.name}</strong>? Thao tác này không thể hoàn tác.</p>
            <div className="dialog-actions">
              <button
                className="button button-secondary"
                data-testid="confirm-no"
                disabled={deleting}
                onClick={() => setProductToDelete(null)}
                type="button"
              >
                Huỷ
              </button>
              <button
                className="button button-danger"
                data-testid="confirm-yes"
                disabled={deleting}
                onClick={confirmDelete}
                type="button"
              >
                {deleting ? 'Đang xoá...' : 'Đồng ý xoá'}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
