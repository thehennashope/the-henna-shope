import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import ProductCard from '../../components/ProductCard';
import SearchBar from '../../components/SearchBar';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

const PRODUCTS_PER_PAGE = 8;

export default function Products() {
  const location = useLocation();
  const { products, categories, loading, error, refreshProducts } = useStore();
  const { addToCart } = useCart();

  const [category, setCategory] = useState(
    () => location.state?.category || 'All'
  );
  const [query, setQuery] = useState('');
  const [shopPage, setShopPage] = useState(1);

  useEffect(() => {
    if (location.state?.category) {
      setCategory(location.state.category);
    }
  }, [location.state?.category]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        (!q ||
          p.name.toLowerCase().includes(q) ||
          (p.desc || '').toLowerCase().includes(q))
    );
  }, [products, category, query]);

  const totalShopPages = Math.ceil(shown.length / PRODUCTS_PER_PAGE);
  const paginatedProducts = shown.slice(
    (shopPage - 1) * PRODUCTS_PER_PAGE,
    shopPage * PRODUCTS_PER_PAGE
  );

  useEffect(() => {
    setShopPage(1);
  }, [category, query]);

  useEffect(() => {
    if (totalShopPages > 0 && shopPage > totalShopPages) {
      setShopPage(totalShopPages);
    }
  }, [shopPage, totalShopPages]);

  return (
    <main className="shop-page">
      <div className="shop-top">
        <div className="eyebrow">THE COLLECTION</div>
        <h1>
          Find your <em>kind of beautiful.</em>
        </h1>
        <p>
          Natural henna essentials for every celebration and everyday ritual.
        </p>
      </div>

      <div className="shop-toolbar">
  <div className="shop-category-wrapper">
    <div className="shop-category-scroll">
      <div className="filters" role="tablist" aria-label="Filter by category">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={category === c ? 'filter active' : 'filter'}
          >
            {c}
          </button>
        ))}
      </div>
    </div>

    <div className="category-scroll-hint">Scroll for more <span>→</span></div>
  </div>

  <SearchBar
    value={query}
    onChange={setQuery}
    placeholder="Search products"
    ariaLabel="Search products"
  />
</div>

      {loading ? (
        <LoadingSpinner message="Loading products..." />
      ) : error ? (
        <EmptyState
          title="Unable to load products"
          description={error}
          action={
            <button
              type="button"
              className="button outline"
              onClick={refreshProducts}
            >
              Try again
            </button>
          }
        />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products found"
          description="Try another search term or clear your category filter."
          action={
            (category !== 'All' || query) && (
              <button
                type="button"
                className="button outline"
                onClick={() => {
                  setCategory('All');
                  setQuery('');
                }}
              >
                Reset filters
              </button>
            )
          }
        />
      ) : (
        <>
          <div className="product-grid shop-grid">
            {paginatedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={addToCart}
              />
            ))}
          </div>

          <Pagination
            currentPage={shopPage}
            totalPages={totalShopPages}
            onPageChange={(page) => {
              setShopPage(page);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </>
      )}
    </main>
  );
}
