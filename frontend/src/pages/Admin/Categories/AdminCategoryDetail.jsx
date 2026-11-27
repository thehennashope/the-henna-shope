import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, Package, Pencil } from 'lucide-react';
import { useStore } from '../../../context/StoreContext';
import { getStartingPrice, money } from '../../../utils/formatters';
import EmptyState from '../../../components/EmptyState';

export default function AdminCategoryDetail() {
  const { id } = useParams();
  const categoryName = decodeURIComponent(id || '');
  const { products } = useStore();

  const associated = products.filter(
    (p) => p.category?.toLowerCase() === categoryName.toLowerCase()
  );

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <Link to="/admin/categories" className="text-link">
            <ArrowLeft size={16} /> Back to Categories
          </Link>
          <h2 style={{ marginTop: 10 }}>{categoryName}</h2>
          <p>
            {associated.length}{' '}
            {associated.length === 1 ? 'product' : 'products'} in this category.
          </p>
        </div>
      </div>

      {associated.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products in this category"
          description="Assign products to this category from the Products section."
          action={
            <Link to="/admin/products/new" className="button dark">
              Add Product
            </Link>
          }
        />
      ) : (
        <div className="admin-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Starting Price</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {associated.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="admin-product-cell">
                        <img src={p.image} alt={p.name} />
                        <strong>{p.name}</strong>
                      </div>
                    </td>
                    <td>
                      <strong>{money(getStartingPrice(p))}</strong>
                    </td>
                    <td>
                      <span
                        className={`admin-status-pill ${
                          p.inStock === false ? 'danger' : 'success'
                        }`}
                      >
                        {p.inStock === false ? 'Out of stock' : 'In stock'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <Link
                          to={`/admin/products/${p.id}`}
                          className="admin-icon-btn"
                          aria-label={`View ${p.name}`}
                        >
                          <Eye size={16} />
                        </Link>
                        <Link
                          to={`/admin/products/${p.id}/edit`}
                          className="admin-icon-btn"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Pencil size={16} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
