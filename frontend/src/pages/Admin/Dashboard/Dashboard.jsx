import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FolderTree,
  Package,
  Plus,
  XCircle,
} from 'lucide-react';
import { useStore } from '../../../context/StoreContext';
import { getStartingPrice, money } from '../../../utils/formatters';
import LoadingSpinner from '../../../components/LoadingSpinner';

export default function Dashboard() {
  const { products, customCategories, loading: storeLoading } = useStore();

  const inStockCount = products.filter((p) => p.inStock !== false).length;
  const outOfStockCount = products.length - inStockCount;

  const categoryBreakdown = customCategories.map((cat) => ({
    name: cat,
    count: products.filter((p) => p.category === cat).length,
  }));
  const maxCategoryCount = Math.max(
    1,
    ...categoryBreakdown.map((c) => c.count)
  );

  if (storeLoading) {
    return <LoadingSpinner message="Loading dashboard overview..." />;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h2>Overview</h2>
          <p>Real-time summary of your store products and categories.</p>
        </div>
        <div className="admin-head-actions">
          <Link to="/admin/products/new" className="button dark">
            <Plus size={16} /> Add Product
          </Link>
        </div>
      </div>

      <section className="admin-kpi-grid" aria-label="Store statistics">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon">
            <Package size={20} />
          </div>
          <div>
            <span>Total Products</span>
            <strong>{products.length}</strong>
            <small>Listed in catalog</small>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-icon">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>In Stock</span>
            <strong>{inStockCount}</strong>
            <small>Available to order</small>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-icon">
            <XCircle size={20} />
          </div>
          <div>
            <span>Out of Stock</span>
            <strong>{outOfStockCount}</strong>
            <small>Currently unavailable</small>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-icon">
            <FolderTree size={20} />
          </div>
          <div>
            <span>Total Categories</span>
            <strong>{customCategories.length}</strong>
            <small>Active store collections</small>
          </div>
        </div>
      </section>

      <div className="admin-overview-grid">
        <section className="admin-card">
          <div className="admin-card-head">
            <h3>Products by Category</h3>
            <Link to="/admin/categories" className="text-link">
              Manage <ArrowRight size={14} />
            </Link>
          </div>

          {categoryBreakdown.length === 0 ? (
            <p className="admin-muted">No categories created yet.</p>
          ) : (
            <div className="admin-bar-list">
              {categoryBreakdown.map((cat) => (
                <div key={cat.name} className="admin-bar-row">
                  <div className="admin-bar-labels">
                    <span>{cat.name}</span>
                    <strong>{cat.count}</strong>
                  </div>
                  <div className="admin-bar-track">
                    <div
                      className="admin-bar-fill"
                      style={{
                        width: `${Math.round((cat.count / maxCategoryCount) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <h3>Recent Products</h3>
            <Link to="/admin/products" className="text-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {products.length === 0 ? (
            <p className="admin-muted">No products added yet.</p>
          ) : (
            <div className="admin-recent-list">
              {products.slice(0, 5).map((p) => (
                <Link
                  key={p.id}
                  to={`/admin/products/${p.id}`}
                  className="admin-recent-item"
                >
                  <img src={p.image} alt={p.name} />
                  <div className="admin-recent-info">
                    <strong>{p.name}</strong>
                    <small>
                      {p.category} · {money(getStartingPrice(p))}
                    </small>
                  </div>
                  <span
                    className={`admin-status-pill ${
                      p.inStock === false ? 'danger' : 'success'
                    }`}
                  >
                    {p.inStock === false ? 'Out of stock' : 'In stock'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
