import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../../../context/StoreContext';
import { deleteProduct } from '../../../services/productService';
import { getStartingPrice, money } from '../../../utils/formatters';
import EmptyState from '../../../components/EmptyState';

export default function AdminProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, setProducts, showNotice } = useStore();

  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="admin-page">
        <EmptyState
          title="Product not found"
          description="This product may have been deleted."
          action={
            <Link to="/admin/products" className="button dark">
              Back to Products
            </Link>
          }
        />
      </div>
    );
  }

  async function handleDelete() {
    const result = await Swal.fire({
      title: 'Delete product?',
      text: `Permanently delete “${product.name}”?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      confirmButtonColor: '#a33b32',
      background: '#fffdf7',
      color: '#294b38',
    });
    if (!result.isConfirmed) return;

    try {
      await deleteProduct(product.id);
      setProducts((prev) => prev.filter((item) => item.id !== product.id));
      showNotice(`“${product.name}” deleted.`);
      navigate('/admin/products');
    } catch (err) {
      Swal.fire({
        title: 'Delete failed',
        text: err.message || 'Could not delete product.',
        icon: 'error',
        confirmButtonColor: '#294b38',
      });
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <Link to="/admin/products" className="text-link">
            <ArrowLeft size={16} /> Back to Products
          </Link>
          <h2 style={{ marginTop: 10 }}>{product.name}</h2>
        </div>
        <div className="admin-head-actions">
          <Link to={`/admin/products/${product.id}/edit`} className="button dark">
            <Pencil size={15} /> Edit Product
          </Link>
          <button
            type="button"
            className="button outline admin-danger-btn"
            onClick={handleDelete}
          >
            <Trash2 size={15} /> Delete
          </button>
        </div>
      </div>

      <div className="admin-card admin-detail-grid">
        <img
          src={product.image}
          alt={product.name}
          className="admin-detail-image"
        />

        <div className="admin-detail-body">
          <div className="admin-detail-badges">
            <span className="admin-status-pill">{product.category}</span>
            {product.tag && <span className="admin-status-pill">{product.tag}</span>}
            <span
              className={`admin-status-pill ${
                product.inStock === false ? 'danger' : 'success'
              }`}
            >
              {product.inStock === false ? 'Out of stock' : 'In stock'}
            </span>
          </div>

          <p className="admin-detail-price">
            Starting at <strong>{money(getStartingPrice(product))}</strong>
            {product.oldPrice && (
              <del style={{ marginLeft: 10, color: '#888' }}>
                {money(product.oldPrice)}
              </del>
            )}
          </p>

          {product.desc && <p className="admin-detail-desc">{product.desc}</p>}

          <div>
            <h4>Sizes &amp; Pricing</h4>
            <div className="admin-size-chips">
              {(product.sizes || []).map((s, idx) => (
                <div key={idx} className="admin-size-chip">
                  <span>{s.label || `${s.quantity} ${s.unit}`}</span>
                  <strong>{money(s.price)}</strong>
                </div>
              ))}
            </div>
          </div>

          {product.bulkDiscountEnabled && (
            <div className="admin-subcard">
              <strong>Bulk Discount Enabled</strong>
              <small>
                Buy {product.bulkMinimumQuantity}+ and save{' '}
                {money(product.bulkDiscountAmount)}
              </small>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
