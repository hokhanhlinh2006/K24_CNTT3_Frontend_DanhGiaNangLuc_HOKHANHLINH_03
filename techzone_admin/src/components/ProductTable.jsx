import { Link } from 'react-router-dom';

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

function ProductRow({ product, categoryName, onDelete }) {
  return (
    <tr data-testid="product-row">
      <td data-label="Sản phẩm">
        <div className="product-name">{product.name}</div>
      </td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryName || product.category}</td>
      <td data-label="Giá">{currency.format(Number(product.price) || 0)}</td>
      <td data-label="Tồn kho">
        {Number(product.stock) === 0 ? <span className="stock-empty">Tạm hết</span> : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span
          className={`status-badge ${product.status === 'active' ? 'status-active' : 'status-inactive'}`}
          data-testid="product-status"
        >
          {product.status === 'active' ? 'Đang kinh doanh' : 'Ngừng kinh doanh'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="row-actions">
          <Link className="button button-quiet" data-testid="edit-button" to={`/products/${product.id}/edit`}>
            Sửa
          </Link>
          <button
            className="button button-danger-quiet"
            data-testid="delete-button"
            onClick={() => onDelete?.(product)}
            type="button"
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function ProductTable({ products, categories = [], onDelete }) {
  const categoryNames = Object.fromEntries(categories.map((category) => [category.id, category.name]));

  return (
    <div className="table-scroll">
      <table className="product-table" data-testid="product-table">
        <thead>
          <tr>
            <th scope="col">Tên</th>
            <th scope="col">SKU</th>
            <th scope="col">Danh mục</th>
            <th scope="col">Giá bán</th>
            <th scope="col">Tồn kho</th>
            <th scope="col">Trạng thái</th>
            <th scope="col">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              categoryName={categoryNames[product.category]}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
