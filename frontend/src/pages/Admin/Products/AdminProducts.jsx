import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Package, Pencil, Plus, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../../../context/StoreContext';
import { deleteProduct } from '../../../services/productService';
import { getStartingPrice, money } from '../../../utils/formatters';
import SearchBar from '../../../components/SearchBar';
import Pagination from '../../../components/Pagination';
import LoadingSpinner from '../../../components/LoadingSpinner';
import EmptyState from '../../../components/EmptyState';

const PAGE_SIZE = 10;

export default function AdminProducts() {
  const { products, setProducts, customCategories, loading, showNotice } =
    useStore();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      const matchesCat =
        categoryFilter === 'All' || p.category === categoryFilter;
      const matchesStock =
        stockFilter === 'all' ||
        (stockFilter === 'in' && p.inStock !== false) ||
        (stockFilter === 'out' && p.inStock === false);
      return matchesQuery && matchesCat && matchesStock;
    });

    const sorted = [...list];
    if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => getStartingPrice(a) - getStartingPrice(b));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => getStartingPrice(b) - getStartingPrice(a));
    }
    return sorted;
  }, [products, query, categoryFilter, stockFilter, sortBy]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function handleDelete(product) {
    const result = await Swal.fire({
      title: 'Delete product?',
      text: `Permanently delete “${product.name}”? This cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#a33b32',
      cancelButtonColor: '#6f786b',
      background: '#fffdf7',
      color: '#294b38',
    });

    if (!result.isConfirmed) return;

    try {
      await deleteProduct(product.id);
      setProducts((prev) => prev.filter((item) => item.id !== product.id));
      showNotice(`“${product.name}” deleted successfully.`);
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
          <h2>Products</h2>
          <p>
            Manage your store catalog ({filtered.length} of {products.length}{' '}
            products).
          </p>
        </div>
        <Link to="/admin/products/new" className="button dark">
          <Plus size={16} /> Add Product
        </Link>
      </div>

      <div className="admin-toolbar">
        <SearchBar
          value={query}
          onChange={(val) => {
            setQuery(val);
            setPage(1);
          }}
          placeholder="Search products..."
          ariaLabel="Search admin products"
        />

        <div className="admin-toolbar-filters">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {customCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by stock"
          >
            <option value="all">All Stock</option>
            <option value="in">In Stock</option>
            <option value="out">Out of Stock</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
          >
            <option value="newest">Newest First</option>
            <option value="name">Name (A–Z)</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading products..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No matching products"
          description="Try adjusting your search or filters, or add a new product."
          action={
            <Link to="/admin/products/new" className="button dark">
              <Plus size={16} /> Add Product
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
                  <th>Category</th>
                  <th>Starting Price</th>
                  <th>Sizes</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="admin-product-cell">
                        <img src={p.image} alt={p.name} />
                        <div>
                          <strong>{p.name}</strong>
                          {p.tag && <small className="admin-muted">{p.tag}</small>}
                        </div>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td>
                      <strong>{money(getStartingPrice(p))}</strong>
                    </td>
                    <td>{(p.sizes || []).length} size(s)</td>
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
                          title="View details"
                          aria-label={`View ${p.name}`}
                        >
                          <Eye size={16} />
                        </Link>
                        <Link
                          to={`/admin/products/${p.id}/edit`}
                          className="admin-icon-btn"
                          title="Edit product"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Pencil size={16} />
                        </Link>
                        <button
                          type="button"
                          className="admin-icon-btn danger"
                          title="Delete product"
                          aria-label={`Delete ${p.name}`}
                          onClick={() => handleDelete(p)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
