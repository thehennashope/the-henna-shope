import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useCart } from '../../context/CartContext';
import { getBulkDiscount, isMongoObjectId, money } from '../../utils/formatters';
import EmptyState from '../../components/EmptyState';

const INITIAL_ORDER = {
  name: '',
  pincode: '',
  house: '',
  locality: '',
  postOffice: '',
  district: '',
  state: '',
  phone1: '',
  phone2: '',
};

export default function Checkout() {
  const {
    cart,
    clearCart,
    originalTotal,
    discountTotal,
    total,
    hasOutOfStockItems,
  } = useCart();

  const [order, setOrder] = useState(INITIAL_ORDER);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // India Post PIN code lookup state
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeStatus, setPincodeStatus] = useState('idle'); // idle | loading | valid | error
  const [pincodeMessage, setPincodeMessage] = useState('');
  const [postOffices, setPostOffices] = useState([]);

  const lastLookedUpPincodeRef = useRef('');
  const manuallyEditedRef = useRef({
    postOffice: false,
    district: false,
    state: false,
  });

  // Trigger India Post lookup when pincode reaches exactly 6 digits.
  useEffect(() => {
    const cleanPin = order.pincode.replace(/\D/g, '');

    if (cleanPin.length !== 6) {
      lastLookedUpPincodeRef.current = '';
      setPincodeLoading(false);
      setPincodeStatus('idle');
      setPincodeMessage('');
      setPostOffices([]);
      return;
    }

    if (lastLookedUpPincodeRef.current === cleanPin) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        setPincodeLoading(true);
        setPincodeStatus('loading');
        setPincodeMessage('Looking up location...');
        lastLookedUpPincodeRef.current = cleanPin;

        const response = await fetch(
          `https://api.postalpincode.in/pincode/${cleanPin}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Unable to verify PIN code right now.');
        }

        const payload = await response.json();
        const result = Array.isArray(payload) ? payload[0] : null;
        const offices = Array.isArray(result?.PostOffice)
          ? result.PostOffice
          : [];

        if (result?.Status !== 'Success' || offices.length === 0) {
          setPostOffices([]);
          setPincodeStatus('error');
          setPincodeMessage(
            'No location found for this PIN code. Please check and enter a valid 6-digit Indian PIN code.'
          );
          setErrors((prev) => ({
            ...prev,
            pincode: 'Enter a valid Indian PIN code that resolves to a location.',
          }));
          return;
        }

        setPostOffices(offices);
        setPincodeStatus('valid');
        const first = offices[0];
        setPincodeMessage(
          `${first.District}, ${first.State} (${offices.length} post office${offices.length === 1 ? '' : 's'} found)`
        );

        setOrder((prev) => ({
          ...prev,
          district:
            !manuallyEditedRef.current.district || !prev.district.trim()
              ? first.District || prev.district
              : prev.district,
          state:
            !manuallyEditedRef.current.state || !prev.state.trim()
              ? first.State || prev.state
              : prev.state,
          postOffice:
            !manuallyEditedRef.current.postOffice || !prev.postOffice.trim()
              ? offices.length === 1
                ? first.Name || prev.postOffice
                : first.Name || prev.postOffice
              : prev.postOffice,
        }));

        setErrors((prev) => {
          const next = { ...prev };
          delete next.pincode;
          if (first.District) delete next.district;
          if (first.State) delete next.state;
          if (first.Name) delete next.postOffice;
          return next;
        });
      } catch (err) {
        if (err.name === 'AbortError') return;
        lastLookedUpPincodeRef.current = '';
        setPostOffices([]);
        setPincodeStatus('error');
        setPincodeMessage(
          'Could not reach the PIN code lookup service. Please check your connection and try again.'
        );
        setErrors((prev) => ({
          ...prev,
          pincode: 'Unable to verify PIN code. Check your internet connection.',
        }));
      } finally {
        if (!controller.signal.aborted) {
          setPincodeLoading(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [order.pincode]);

  function validateField(field, value, currentPinStatus = pincodeStatus) {
    const trimmed = String(value || '').trim();

    switch (field) {
      case 'name':
        if (!trimmed) return 'Full name is required.';
        if (trimmed.length < 2) return 'Name must be at least 2 characters.';
        return '';
      case 'pincode': {
        const cleanPin = String(value || '').replace(/\D/g, '');
        if (!cleanPin) return 'PIN code is required.';
        if (!/^\d{6}$/.test(cleanPin)) {
          return 'PIN code must be exactly 6 digits.';
        }
        if (currentPinStatus === 'error') {
          return 'Please enter a valid Indian PIN code.';
        }
        if (currentPinStatus === 'loading') {
          return 'Verifying PIN code...';
        }
        if (currentPinStatus !== 'valid') {
          return 'PIN code must resolve to a valid location.';
        }
        return '';
      }
      case 'house':
        if (!trimmed) return 'House name / No is required.';
        if (trimmed.length < 2) return 'Please enter a valid house name or number.';
        return '';
      case 'locality':
        if (!trimmed) return 'Locality is required.';
        if (trimmed.length < 2) return 'Please enter a valid locality.';
        return '';
      case 'postOffice':
        if (!trimmed) return 'Post office is required.';
        if (trimmed.length < 2) return 'Please enter a valid post office.';
        return '';
      case 'district':
        if (!trimmed) return 'District is required.';
        if (trimmed.length < 2) return 'Please enter a valid district.';
        return '';
      case 'state':
        if (!trimmed) return 'State is required.';
        if (trimmed.length < 2) return 'Please enter a valid state.';
        return '';
      case 'phone1': {
        const cleanPhone = String(value || '').replace(/\D/g, '');
        if (!cleanPhone) return 'Primary phone number is required.';
        if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
          return 'Enter a valid 10-digit Indian mobile number.';
        }
        return '';
      }
      case 'phone2': {
        const cleanAlt = String(value || '').replace(/\D/g, '');
        if (trimmed && !/^[6-9]\d{9}$/.test(cleanAlt)) {
          return 'Alternate number must be a valid 10-digit Indian mobile number.';
        }
        return '';
      }
      default:
        return '';
    }
  }

  function handleFieldChange(field, rawValue) {
    let nextValue = rawValue;
    if (field === 'pincode') {
      nextValue = rawValue.replace(/\D/g, '').slice(0, 6);
    } else if (field === 'phone1' || field === 'phone2') {
      nextValue = rawValue.replace(/\D/g, '').slice(0, 10);
    }

    if (field === 'postOffice' || field === 'district' || field === 'state') {
      manuallyEditedRef.current[field] = Boolean(String(nextValue).trim());
    }

    setOrder((prev) => ({ ...prev, [field]: nextValue }));

    if (errors[field]) {
      const msg =
        field === 'pincode'
          ? /^\d{6}$/.test(nextValue)
            ? ''
            : validateField(field, nextValue)
          : validateField(field, nextValue);
      setErrors((prev) => {
        const updated = { ...prev };
        if (!msg) delete updated[field];
        else updated[field] = msg;
        return updated;
      });
    }
  }

  function handleFieldBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const msg = validateField(field, order[field]);
    setErrors((prev) => {
      const updated = { ...prev };
      if (msg) updated[field] = msg;
      else delete updated[field];
      return updated;
    });
  }

  function validateAllFields() {
    const fields = [
      'name',
      'pincode',
      'house',
      'locality',
      'postOffice',
      'district',
      'state',
      'phone1',
      'phone2',
    ];
    const nextErrors = {};
    const nextTouched = {};

    for (const f of fields) {
      nextTouched[f] = true;
      const msg = validateField(f, order[f]);
      if (msg) nextErrors[f] = msg;
    }

    setTouched((prev) => ({ ...prev, ...nextTouched }));
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleOrderSubmit(e) {
    e.preventDefault();
    if (!cart.length || isPlacingOrder) return;

    if (hasOutOfStockItems) {
      Swal.fire({
        icon: 'warning',
        title: 'Item out of stock',
        text: 'Your bag contains an out-of-stock product. Please update your cart first.',
        confirmButtonColor: '#294b38',
      });
      return;
    }

    if (cart.some((item) => !isMongoObjectId(String(item._id || item.id || '')))) {
      Swal.fire({
        title: 'Invalid product in your bag',
        text: 'An older product in your bag does not have a MongoDB ID. Remove it and add the updated product again.',
        icon: 'warning',
        confirmButtonColor: '#294b38',
      });
      return;
    }

    const isValid = validateAllFields();
    if (!isValid) {
      Swal.fire({
        icon: 'warning',
        title: 'Check your delivery details',
        text: 'Please fix the highlighted fields before placing your order.',
        confirmButtonColor: '#294b38',
      });
      return;
    }

    const cleanPhone1 = order.phone1.replace(/\D/g, '');
    const cleanPhone2 = order.phone2.replace(/\D/g, '');
    const cleanPincode = order.pincode.replace(/\D/g, '');

    const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(
      /\D/g,
      ''
    );

    if (!whatsappNumber || whatsappNumber.includes('XXXXXXXXXX')) {
      Swal.fire({
        title: 'WhatsApp number not configured',
        text: 'Please contact the store owner to configure VITE_WHATSAPP_NUMBER.',
        icon: 'info',
        confirmButtonColor: '#294b38',
        background: '#fffdf7',
        color: '#294b38',
      });
      return;
    }

    const itemLines = cart
      .map((item) => {
        const lineOriginal = Number(item.price) * Number(item.qty);
        const lineDiscount = getBulkDiscount(item);
        const lineFinal = lineOriginal - lineDiscount;

        let text =
          `- ${item.name}` +
          (item.selectedSize ? ` (${item.selectedSize})` : '') +
          ` x ${item.qty}\n` +
          `  Price: ${money(item.price)}\n` +
          `  Subtotal: ${money(lineOriginal)}`;

        if (lineDiscount > 0) {
          text += `\n  Bulk discount: -${money(lineDiscount)}`;
        }
        text += `\n  Final: ${money(lineFinal)}`;
        return text;
      })
      .join('\n\n');

    const message = [
      'NEW ORDER',
      '',
      'CUSTOMER DETAILS',
      `Name: ${order.name.trim()}`,
      `Phone 1: ${cleanPhone1}`,
      order.phone2.trim() ? `Phone 2: ${cleanPhone2}` : '',
      '',
      'DELIVERY ADDRESS',
      `House name/No: ${order.house.trim()}`,
      `Locality: ${order.locality.trim()}`,
      `Post office: ${order.postOffice.trim()}`,
      `District: ${order.district.trim()}`,
      `State: ${order.state.trim()}`,
      `Pincode: ${cleanPincode}`,
      '',
      'ORDER SUMMARY',
      itemLines,
      '',
      `Subtotal: ${money(originalTotal)}`,
      discountTotal > 0 ? `Bulk discount: -${money(discountTotal)}` : '',
      `TOTAL: ${money(total)}`,
      '',
      'Please confirm availability and delivery.',
    ]
      .filter((line) => line !== '')
      .join('\n');

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      message
    )}`;

    setIsPlacingOrder(true);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    clearCart();
    setOrder(INITIAL_ORDER);
    setErrors({});
    setTouched({});
    setIsPlacingOrder(false);

    Swal.fire({
      title: 'Opening WhatsApp!',
      text: 'Please send the prefilled WhatsApp message to confirm your order.',
      icon: 'success',
      iconColor: '#294b38',
      background: '#fffdf7',
      color: '#294b38',
      confirmButtonColor: '#294b38',
      confirmButtonText: 'Lovely!',
      width: '360px',
      padding: '1.1rem',
    });
  }

  return (
    <main className="checkout-page">
      <div className="cart-page-header">
        <div>
          <Link to="/cart" className="text-link">
            <ArrowLeft size={16} /> Back to bag
          </Link>
          <div className="eyebrow" style={{ marginTop: 14 }}>
            DELIVERY &amp; ORDER CONFIRMATION
          </div>
          <h1>Checkout</h1>
        </div>
      </div>

      {cart.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is empty"
          description="Add products to your bag before checking out."
          action={
            <Link to="/products" className="button dark">
              Explore products <ArrowRight size={16} />
            </Link>
          }
        />
      ) : (
        <div className="checkout-page-layout">
          <section className="checkout-form-panel" aria-label="Customer and delivery details">
            <form
              className="checkout-form checkout-form--full"
              onSubmit={handleOrderSubmit}
              noValidate
            >
              <div className="checkout-section-head">
                <h2>Customer &amp; Delivery Details</h2>
                <p>
                  Enter your 6-digit PIN code first to automatically fill your
                  district, state, and post office.
                </p>
              </div>

              <div className="checkout-field">
                <label htmlFor="checkout-name">
                  Full Name <span>*</span>
                </label>
                <input
                  id="checkout-name"
                  required
                  type="text"
                  placeholder="Name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={80}
                  value={order.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  onBlur={() => handleFieldBlur('name')}
                  className={touched.name && errors.name ? 'input-invalid' : ''}
                />
                {touched.name && errors.name && (
                  <small className="field-error">{errors.name}</small>
                )}
              </div>

              {/* PINCODE FIRST */}
              <div className="checkout-field">
                <label htmlFor="checkout-pincode">
                  Pincode (6 digits) <span>*</span>
                </label>
                <div className="pincode-input-wrap">
                  <input
                    id="checkout-pincode"
                    required
                    type="text"
                    inputMode="numeric"
                    placeholder="Pincode (6 digits)"
                    autoComplete="postal-code"
                    maxLength={6}
                    value={order.pincode}
                    onChange={(e) =>
                      handleFieldChange('pincode', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('pincode')}
                    className={
                      touched.pincode && errors.pincode ? 'input-invalid' : ''
                    }
                  />
                  {pincodeLoading && (
                    <span className="pincode-spinner" aria-live="polite">
                      <Loader2 size={16} className="spin-icon" />
                    </span>
                  )}
                </div>

                {pincodeStatus === 'loading' && (
                  <small className="pincode-status is-loading">
                    Looking up location...
                  </small>
                )}
                {pincodeStatus === 'valid' && pincodeMessage && (
                  <small className="pincode-status is-valid">
                    <CheckCircle2 size={14} /> {pincodeMessage}
                  </small>
                )}
                {(pincodeStatus === 'error' || (touched.pincode && errors.pincode)) && (
                  <small className="field-error">
                    {errors.pincode || pincodeMessage}
                  </small>
                )}
              </div>

              {postOffices.length > 1 && (
                <div className="checkout-field">
                  <label htmlFor="checkout-postoffice-select">
                    Select Post Office ({postOffices.length} options)
                  </label>
                  <select
                    id="checkout-postoffice-select"
                    value={
                      postOffices.some((po) => po.Name === order.postOffice)
                        ? order.postOffice
                        : ''
                    }
                    onChange={(e) => {
                      const chosenName = e.target.value;
                      const match = postOffices.find(
                        (po) => po.Name === chosenName
                      );
                      manuallyEditedRef.current.postOffice = false;
                      setOrder((prev) => ({
                        ...prev,
                        postOffice: chosenName,
                        district: match?.District || prev.district,
                        state: match?.State || prev.state,
                      }));
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.postOffice;
                        return next;
                      });
                    }}
                    className="checkout-select"
                  >
                    {postOffices.map((po, idx) => (
                      <option key={`${po.Name}-${idx}`} value={po.Name}>
                        {po.Name} ({po.BranchType || 'Post Office'})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="checkout-field">
                <label htmlFor="checkout-postoffice">
                  Post Office <span>*</span>
                </label>
                <input
                  id="checkout-postoffice"
                  required
                  type="text"
                  placeholder="Post office"
                  minLength={2}
                  maxLength={100}
                  value={order.postOffice}
                  onChange={(e) =>
                    handleFieldChange('postOffice', e.target.value)
                  }
                  onBlur={() => handleFieldBlur('postOffice')}
                  className={
                    touched.postOffice && errors.postOffice
                      ? 'input-invalid'
                      : ''
                  }
                />
                {touched.postOffice && errors.postOffice && (
                  <small className="field-error">{errors.postOffice}</small>
                )}
              </div>

              <div className="checkout-form-row">
                <div className="checkout-field">
                  <label htmlFor="checkout-district">
                    District <span>*</span>
                  </label>
                  <input
                    id="checkout-district"
                    required
                    type="text"
                    placeholder="District"
                    autoComplete="address-level2"
                    minLength={2}
                    maxLength={100}
                    value={order.district}
                    onChange={(e) =>
                      handleFieldChange('district', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('district')}
                    className={
                      touched.district && errors.district ? 'input-invalid' : ''
                    }
                  />
                  {touched.district && errors.district && (
                    <small className="field-error">{errors.district}</small>
                  )}
                </div>

                <div className="checkout-field">
                  <label htmlFor="checkout-state">
                    State <span>*</span>
                  </label>
                  <input
                    id="checkout-state"
                    required
                    type="text"
                    placeholder="State"
                    autoComplete="address-level1"
                    minLength={2}
                    maxLength={100}
                    value={order.state}
                    onChange={(e) => handleFieldChange('state', e.target.value)}
                    onBlur={() => handleFieldBlur('state')}
                    className={
                      touched.state && errors.state ? 'input-invalid' : ''
                    }
                  />
                  {touched.state && errors.state && (
                    <small className="field-error">{errors.state}</small>
                  )}
                </div>
              </div>

              <div className="checkout-field">
                <label htmlFor="checkout-house">
                  House name / No <span>*</span>
                </label>
                <input
                  id="checkout-house"
                  required
                  type="text"
                  placeholder="House name/No"
                  autoComplete="address-line1"
                  minLength={2}
                  maxLength={120}
                  value={order.house}
                  onChange={(e) => handleFieldChange('house', e.target.value)}
                  onBlur={() => handleFieldBlur('house')}
                  className={touched.house && errors.house ? 'input-invalid' : ''}
                />
                {touched.house && errors.house && (
                  <small className="field-error">{errors.house}</small>
                )}
              </div>

              <div className="checkout-field">
                <label htmlFor="checkout-locality">
                  Locality <span>*</span>
                </label>
                <input
                  id="checkout-locality"
                  required
                  type="text"
                  placeholder="Locality"
                  autoComplete="address-level3"
                  minLength={2}
                  maxLength={100}
                  value={order.locality}
                  onChange={(e) =>
                    handleFieldChange('locality', e.target.value)
                  }
                  onBlur={() => handleFieldBlur('locality')}
                  className={
                    touched.locality && errors.locality ? 'input-invalid' : ''
                  }
                />
                {touched.locality && errors.locality && (
                  <small className="field-error">{errors.locality}</small>
                )}
              </div>

              <div className="checkout-form-row">
                <div className="checkout-field">
                  <label htmlFor="checkout-phone1">
                    Phone number 1 (10 digits) <span>*</span>
                  </label>
                  <input
                    id="checkout-phone1"
                    required
                    type="tel"
                    inputMode="numeric"
                    placeholder="Phone number 1 (10 digits)"
                    autoComplete="tel-national"
                    maxLength={10}
                    value={order.phone1}
                    onChange={(e) =>
                      handleFieldChange('phone1', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('phone1')}
                    className={
                      touched.phone1 && errors.phone1 ? 'input-invalid' : ''
                    }
                  />
                  {touched.phone1 && errors.phone1 && (
                    <small className="field-error">{errors.phone1}</small>
                  )}
                </div>

                <div className="checkout-field">
                  <label htmlFor="checkout-phone2">
                    Phone number 2 (optional)
                  </label>
                  <input
                    id="checkout-phone2"
                    type="tel"
                    inputMode="numeric"
                    placeholder="Phone number 2 (optional)"
                    maxLength={10}
                    value={order.phone2}
                    onChange={(e) =>
                      handleFieldChange('phone2', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('phone2')}
                    className={
                      touched.phone2 && errors.phone2 ? 'input-invalid' : ''
                    }
                  />
                  {touched.phone2 && errors.phone2 && (
                    <small className="field-error">{errors.phone2}</small>
                  )}
                </div>
              </div>

              <button
                className="button whatsapp checkout-submit-btn"
                type="submit"
                disabled={isPlacingOrder || hasOutOfStockItems || pincodeLoading}
              >
                <MessageCircle size={18} />
                <span>
                  {isPlacingOrder
                    ? 'Saving your order...'
                    : hasOutOfStockItems
                      ? 'Item currently out of stock'
                      : 'Order via WhatsApp'}
                </span>
                {!isPlacingOrder && <ArrowRight size={17} />}
              </button>

              <small className="fine-print">
                Your order will be saved and shared with our team on WhatsApp
                for confirmation.
              </small>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
