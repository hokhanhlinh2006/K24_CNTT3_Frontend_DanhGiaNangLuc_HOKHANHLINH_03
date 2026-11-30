import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useToast } from '../context/ToastContext.jsx';

const initialForm = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function validate(values) {
  const errors = {};
  const trimmedName = values.name.trim();
  if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải có từ 3 đến 100 ký tự.';
  }
  if (!/^[A-Z]{4}-\d{3}$/.test(values.sku)) {
    errors.sku = 'SKU phải có dạng ABCD-123 (4 chữ in hoa và 3 chữ số).';
  }
  if (!values.category) errors.category = 'Vui lòng chọn danh mục.';
  if (values.price === '' || !Number.isFinite(Number(values.price)) || Number(values.price) <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0.';
  }
  if (values.stock === '' || !Number.isInteger(Number(values.stock)) || Number(values.stock) < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm.';
  }
  return errors;
}

export default function ProductFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const setToast = useToast();
  const [values, setValues] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loadingProduct, setLoadingProduct] = useState(editing);
  const [saving, setSaving] = useState(false);
  const submitLock = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    api.get('/categories', { signal: controller.signal })
      .then((response) => setCategories(response.data))
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setFormError(requestError.response?.data?.message || 'Không thể tải danh mục. Vui lòng thử lại.');
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!editing) return undefined;
    const controller = new AbortController();
    api.get(`/products/${id}`, { signal: controller.signal })
      .then(({ data }) => {
        setValues({
          name: data.name,
          sku: data.sku,
          category: data.category,
          price: String(data.price),
          stock: String(data.stock),
          status: data.status,
        });
      })
      .catch((requestError) => {
        if (controller.signal.aborted) return;
        if (requestError.response?.status === 404) {
          setFormError('Không tìm thấy sản phẩm');
        } else {
          setFormError(requestError.response?.data?.message || 'Không thể tải sản phẩm. Vui lòng thử lại.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingProduct(false);
      });
    return () => controller.abort();
  }, [editing, id]);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: '' }));
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitLock.current || saving) return;
    const errors = validate(values);
    setFieldErrors(errors);
    setFormError('');
    if (Object.keys(errors).length > 0) return;

    submitLock.current = true;
    setSaving(true);
    const body = {
      ...values,
      name: values.name.trim(),
      price: Number(values.price),
      stock: Number(values.stock),
    };

    try {
      if (editing) await api.put(`/products/${id}`, body);
      else await api.post('/products', body);
      setToast(editing ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm');
      navigate('/products');
    } catch (requestError) {
      const status = requestError.response?.status;
      const message = requestError.response?.data?.message;
      const field = requestError.response?.data?.field;
      if (status === 404) setFormError('Không tìm thấy sản phẩm');
      else if (field) setFieldErrors((current) => ({ ...current, [field]: message || 'Giá trị không hợp lệ.' }));
      else setFormError(message || 'Không thể lưu sản phẩm. Vui lòng thử lại.');
    } finally {
      submitLock.current = false;
      setSaving(false);
    }
  }

  function fieldError(name) {
    return fieldErrors[name] ? (
      <span className="field-error" data-testid={`field-error-${name}`} role="alert">{fieldErrors[name]}</span>
    ) : null;
  }

  return (
    <section className="form-page">
      <Link className="back-link" to="/products">← Quay lại danh sách</Link>
      <div className="form-heading">
        <p className="eyebrow">KHO HÀNG / SẢN PHẨM</p>
        <h1>{editing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <p className="page-description">
          {editing ? 'Cập nhật thông tin sản phẩm trong kho.' : 'Điền thông tin để thêm sản phẩm mới vào kho.'}
        </p>
      </div>

      {loadingProduct ? (
        <div className="state-message"><span className="spinner" aria-hidden="true" /> Đang tải sản phẩm...</div>
      ) : (
        <form className="product-form" data-testid="product-form" onSubmit={handleSubmit} noValidate>
          {formError && <div className="form-error" role="alert">{formError}</div>}
          <div className="form-grid">
            <div className="form-field form-field-wide">
              <label htmlFor="product-name">Tên sản phẩm</label>
              <input id="product-name" name="name" value={values.name} onChange={updateField} maxLength={120} />
              {fieldError('name')}
            </div>
            <div className="form-field">
              <label htmlFor="product-sku">SKU</label>
              <input id="product-sku" name="sku" value={values.sku} onChange={updateField} placeholder="VD: PHON-001" />
              {fieldError('sku')}
            </div>
            <div className="form-field">
              <label htmlFor="product-category">Danh mục</label>
              <select id="product-category" name="category" value={values.category} onChange={updateField}>
                <option value="">Chọn danh mục</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
              {fieldError('category')}
            </div>
            <div className="form-field">
              <label htmlFor="product-price">Giá bán (₫)</label>
              <input id="product-price" name="price" type="number" value={values.price} onChange={updateField} min="0" step="any" />
              {fieldError('price')}
            </div>
            <div className="form-field">
              <label htmlFor="product-stock">Tồn kho</label>
              <input id="product-stock" name="stock" type="number" value={values.stock} onChange={updateField} min="0" step="1" />
              {fieldError('stock')}
            </div>
            <div className="form-field">
              <label htmlFor="product-status">Trạng thái</label>
              <select id="product-status" name="status" value={values.status} onChange={updateField}>
                <option value="active">Đang bán</option>
                <option value="inactive">Ngừng bán</option>
              </select>
            </div>
          </div>
          <div className="form-actions">
            <Link className="button button-secondary" to="/products">Huỷ</Link>
            <button className="button button-primary" data-testid="submit-button" disabled={saving} type="submit">
              {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
