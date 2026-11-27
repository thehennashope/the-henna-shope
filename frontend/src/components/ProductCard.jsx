import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ShoppingBag, Sparkles } from 'lucide-react';
import { money } from '../utils/formatters';

export default function ProductCard({ product, onAdd }) {
  const pricedSizes = (product.sizes || [])
    .map((size) => ({
      ...size,
      price: Number(size.price),
      label: size.label || `${size.quantity} ${size.unit}`,
    }))
    .filter((size) => Number.isFinite(size.price) && size.price > 0);

  const sizeOptionsKey = pricedSizes
    .map((size) => `${size.label}:${size.price}`)
    .join('|');

  const [selectedSizeLabel, setSelectedSizeLabel] = useState(
    pricedSizes[0]?.label || ''
  );
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef(null);

  useEffect(() => {
    if (!pricedSizes.some((size) => size.label === selectedSizeLabel)) {
      setSelectedSizeLabel(pricedSizes[0]?.label || '');
    }
  }, [product.id, sizeOptionsKey, selectedSizeLabel]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const selectedSize =
    pricedSizes.find((size) => size.label === selectedSizeLabel) ||
    pricedSizes[0] ||
    null;

  const displayPrice = selectedSize
    ? selectedSize.price
    : Number(product.price) || 0;

  async function handleAddClick() {
    if (product.inStock === false) return;
    const ok = await onAdd(product, selectedSize);
    if (ok) {
      setJustAdded(true);
      if (addedTimerRef.current) {
        window.clearTimeout(addedTimerRef.current);
      }
      addedTimerRef.current = window.setTimeout(() => {
        setJustAdded(false);
      }, 1400);
    }
  }

  return (
    <article className="product-card">
      <div className="product-image">
        <img src={product.image} alt={product.name} loading="lazy" />

        {product.tag && <span className="product-tag">{product.tag}</span>}

        <span
          className={`product-stock-pill ${
            product.inStock === false ? 'out-of-stock' : 'in-stock'
          }`}
        >
          {product.inStock === false ? 'Out of stock' : 'In stock'}
        </span>
      </div>

      <div className="product-card-body">
        {product.category && (
          <span className="product-card-category">{product.category}</span>
        )}

        <div className="product-meta">
          <div className="product-meta-info">
            <h3>{product.name}</h3>

            <div className="product-price-row">
              <span className="product-current-price">
                {money(displayPrice)}
              </span>
              {product.oldPrice && (
                <del className="product-old-price">
                  {money(product.oldPrice)}
                </del>
              )}
            </div>
          </div>

          {pricedSizes.length > 0 && (
            <div className="product-size-select-wrap">
              <select
                value={selectedSizeLabel}
                onChange={(e) => setSelectedSizeLabel(e.target.value)}
                aria-label={`Select size for ${product.name}`}
                className="product-size-select"
              >
                {pricedSizes.map((item) => (
                  <option key={item.label} value={item.label}>
                    {item.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="product-size-chevron" />
            </div>
          )}
        </div>

        {product.desc && <p className="product-desc">{product.desc}</p>}

        {product.bulkDiscountEnabled &&
          Number(product.bulkMinimumQuantity) > 0 &&
          Number(product.bulkDiscountAmount) > 0 && (
            <div className="product-bulk-badge">
              <Sparkles size={13} />
              <span>
                Buy {product.bulkMinimumQuantity}+ &amp; save{' '}
                {money(product.bulkDiscountAmount)}
              </span>
            </div>
          )}

        <button
          type="button"
          className={`product-add-btn ${justAdded ? 'is-added' : ''}`}
          onClick={handleAddClick}
          disabled={product.inStock === false}
        >
          {product.inStock === false ? (
            'Unavailable'
          ) : justAdded ? (
            <>
              <span className="add-tick-badge" aria-hidden="true">
                <Check size={14} strokeWidth={3} className="add-tick-icon" />
              </span>
              <span>Added to Bag</span>
            </>
          ) : (
            <>
              <ShoppingBag size={16} />
              <span>Add to Bag</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
