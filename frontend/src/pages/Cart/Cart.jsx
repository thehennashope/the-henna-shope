import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getBulkDiscount, money } from '../../utils/formatters';
import EmptyState from '../../components/EmptyState';

export default function Cart() {
  const navigate = useNavigate();
  const {
    cart,
    changeQty,
    removeCartItem,
    originalTotal,
    discountTotal,
    total,
    count,
    hasOutOfStockItems,
  } = useCart();

  return (
    <main className="cart-page">
      <div className="cart-page-header">
        <div>
          <Link to="/products" className="text-link">
            <ArrowLeft size={16} /> Continue shopping
          </Link>
          <div className="eyebrow" style={{ marginTop: 14 }}>
            YOUR LITTLE TREASURES
          </div>
          <h1>
            Your Bag <span>({count})</span>
          </h1>
        </div>
      </div>

      {cart.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is waiting"
          description="Explore our natural henna cones, powders, and oils to find something lovely."
          action={
            <Link to="/products" className="button dark">
              Explore products <ArrowRight size={16} />
            </Link>
          }
        />
      ) : (
        <div className="cart-page-layout">
          <section className="cart-items-panel" aria-label="Cart items">
            {cart.map((item) => {
              const cartKey =
                item.cartKey || `${item.id}::${item.selectedSize || ''}`;
              const unavailable =
                item.inStock === false || item.isAvailable === false;
              const lineDiscount = getBulkDiscount(item);
              const lineSubtotal = item.price * item.qty;

              return (
                <article
                  key={cartKey}
                  className={`cart-page-item ${
                    unavailable ? 'is-unavailable' : ''
                  }`}
                >
                  <div className="cart-page-thumb">
                    <img src={item.image} alt={item.name} />
                  </div>

                  <div className="cart-page-item-info">
                    <div className="cart-item-title">
                      <h3>{item.name}</h3>
                    </div>

                    {item.selectedSize && (
                      <span className="cart-item-size">
                        Size: {item.selectedSize}
                      </span>
                    )}

                    <span className="cart-item-unit-price">
                      {money(item.price)} each
                    </span>

                    {item.bulkDiscountEnabled &&
                      Number(item.bulkMinimumQuantity) > 0 &&
                      Number(item.bulkDiscountAmount) > 0 && (
                        <span className="cart-item-bulk-note">
                          Buy {item.bulkMinimumQuantity}+ and save{' '}
                          {money(item.bulkDiscountAmount)}
                        </span>
                      )}

                    <span
                      className={`cart-item-stock ${
                        unavailable ? 'is-out' : 'is-in'
                      }`}
                    >
                      {item.isAvailable === false
                        ? 'This product is no longer available'
                        : item.inStock === false
                          ? 'Out of stock'
                          : 'In stock'}
                    </span>

                    <div className="cart-item-controls">
                      {!unavailable && (
                        <div className="qty">
                          <button
                            type="button"
                            onClick={() => changeQty(cartKey, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus size={13} />
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => changeQty(cartKey, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() => removeCartItem(cartKey)}
                      >
                        <Trash2 size={14} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>

                  <div className="cart-page-item-total">
                    {lineDiscount > 0 && <del>{money(lineSubtotal)}</del>}
                    <strong>{money(lineSubtotal - lineDiscount)}</strong>
                    {lineDiscount > 0 && (
                      <small>Saved {money(lineDiscount)}</small>
                    )}
                  </div>
                </article>
              );
            })}
          </section>

          <aside className="cart-summary-panel" aria-label="Order summary">
            <div className="cart-totals-box">
              <h2>Order Summary</h2>
              <div className="cart-total-row">
                <span>Subtotal ({count} item{count === 1 ? '' : 's'})</span>
                <span>{money(originalTotal)}</span>
              </div>
              {discountTotal > 0 && (
                <div className="cart-total-row discount">
                  <span>Bulk discount</span>
                  <span>- {money(discountTotal)}</span>
                </div>
              )}
              <div className="cart-total-row grand-total">
                <span>Grand Total</span>
                <span>{money(total)}</span>
              </div>
              {discountTotal > 0 && (
                <p className="cart-savings-note">
                  You are saving {money(discountTotal)} on this order!
                </p>
              )}
              <p className="cart-delivery-note">
                Delivery charges, if any, will be confirmed on WhatsApp.
              </p>
            </div>

            {hasOutOfStockItems && (
              <p className="field-error" style={{ marginBottom: 12 }}>
                Remove out-of-stock items from your bag before proceeding to
                checkout.
              </p>
            )}

            <button
              type="button"
              className="button dark cart-checkout-btn"
              disabled={hasOutOfStockItems}
              onClick={() => navigate('/checkout')}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={17} />
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
