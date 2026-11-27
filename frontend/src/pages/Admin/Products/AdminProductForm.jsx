import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Save, X } from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../../../context/StoreContext';
import {
  createProduct,
  updateProduct,
  uploadProductImage,
} from '../../../services/productService';
import { SIZE_UNITS } from '../../../utils/formatters';

export default function AdminProductForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { products, setProducts, customCategories, showNotice } = useStore();

  const existing = isEditing ? products.find((p) => p.id === id) : null;

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [tag, setTag] = useState('');
  const [desc, setDesc] = useState('');
  const [inStock, setInStock] = useState(true);
  const [bulkDiscountEnabled, setBulkDiscountEnabled] = useState(false);
  const [bulkMinimumQuantity, setBulkMinimumQuantity] = useState(5);
  const [bulkDiscountAmount, setBulkDiscountAmount] = useState(0);

  const [productSizes, setProductSizes] = useState([]);
  const [sizeQuantity, setSizeQuantity] = useState('');
  const [sizePrice, setSizePrice] = useState('');
  const [sizeUnit, setSizeUnit] = useState('ml');

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existing) {
      setName(existing.name || '');
      setCategory(existing.category || customCategories[0] || '');
      setOldPrice(existing.oldPrice ?? '');
      setTag(existing.tag || '');
      setDesc(existing.desc || '');
      setInStock(existing.inStock !== false);
      setBulkDiscountEnabled(Boolean(existing.bulkDiscountEnabled));
      setBulkMinimumQuantity(existing.bulkMinimumQuantity ?? 5);
      setBulkDiscountAmount(existing.bulkDiscountAmount ?? 0);
      setProductSizes(
        Array.isArray(existing.sizes)
          ? existing.sizes.map((s) => ({
              ...s,
              price: Number(s.price ?? existing.price ?? ''),
              label: s.label || `${s.quantity} ${s.unit}`,
            }))
          : []
      );
      setSizeUnit(existing.sizes?.[0]?.unit || 'ml');
      setImagePreview(existing.image || '');
    } else if (!isEditing) {
      setName('');
      setCategory(customCategories[0] || '');
      setOldPrice('');
      setTag('');
      setDesc('');
      setInStock(true);
      setBulkDiscountEnabled(false);
      setBulkMinimumQuantity(5);
      setBulkDiscountAmount(0);
      setProductSizes([]);
      setSizeQuantity('');
      setSizePrice('');
      setSizeUnit('ml');
      setImageFile(null);
      setImagePreview('');
    }
  }, [isEditing, existing, customCategories]);

  function handleAddSize() {
    const qty = sizeQuantity.trim();
    const pr = sizePrice.trim();

    if (!qty || !Number.isFinite(Number(qty)) || Number(qty) <= 0) {
      Swal.fire({
        title: 'Enter a valid quantity',
        text: 'Please enter a quantity greater than zero.',
        icon: 'warning',
        confirmButtonColor: '#294b38',
      });
      return;
    }

    if (!pr || !Number.isFinite(Number(pr)) || Number(pr) <= 0) {
      Swal.fire({
        title: 'Enter a valid price',
        text: 'Please enter a price greater than zero for this size.',
        icon: 'warning',
        confirmButtonColor: '#294b38',
      });
      return;
    }

    const label = `${qty} ${sizeUnit}`;
    if (
      productSizes.some(
        (size) => (size.label || `${size.quantity} ${size.unit}`) === label
      )
    ) {
      Swal.fire({
        title: 'Size already added',
        text: 'This size is already in the list.',
        icon: 'info',
        confirmButtonColor: '#294b38',
      });
      return;
    }

    setProductSizes((current) => [
      ...current,
      { quantity: Number(qty), unit: sizeUnit, label, price: Number(pr) },
    ]);
    setSizeQuantity('');
    setSizePrice('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    try {
      setSaving(true);
      let imageUrl = existing?.image || '';

      if (imageFile) {
        imageUrl = await uploadProductImage(imageFile);
      }

      if (!imageUrl) {
        throw new Error('Please choose a product image before saving.');
      }

      if (!productSizes.length) {
        throw new Error('Please add at least one product size with its price.');
      }

      const pricedSizes = productSizes.map((size) => ({
        quantity: Number(size.quantity),
        unit: size.unit,
        price: Number(size.price),
      }));

      if (
        pricedSizes.some(
          (size) =>
            !Number.isFinite(size.quantity) ||
            size.quantity <= 0 ||
            !Number.isFinite(size.price) ||
            size.price <= 0
        )
      ) {
        throw new Error(
          'Every product size must have a valid price greater than zero.'
        );
      }

      const lowestSizePrice = Math.min(...pricedSizes.map((s) => s.price));

      const payload = {
        name: name.trim(),
        category,
        price: lowestSizePrice,
        oldPrice: Number(oldPrice) || null,
        tag: tag.trim() || 'New',
        description: desc,
        image: imageUrl,
        stock: inStock ? 1 : 0,
        bulkDiscountEnabled,
        bulkMinimumQuantity: Math.max(1, Number(bulkMinimumQuantity) || 5),
        bulkDiscountAmount: Math.max(0, Number(bulkDiscountAmount) || 0),
        sizes: pricedSizes,
      };

      const saved = isEditing
        ? await updateProduct(id, payload)
        : await createProduct(payload);

      setProducts((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
      showNotice(
        isEditing
          ? 'Product updated successfully'
          : 'Product created successfully'
      );
      navigate('/admin/products');
    } catch (err) {
      Swal.fire({
        title: 'Could not save product',
        text: err.message || 'Something went wrong while saving the product.',
        icon: 'error',
        confirmButtonColor: '#294b38',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <Link to="/admin/products" className="text-link">
            <ArrowLeft size={16} /> Back to Products
          </Link>
          <h2 style={{ marginTop: 10 }}>
            {isEditing ? 'Edit Product' : 'Add New Product'}
          </h2>
          <p>
            {isEditing
              ? 'Update the product details below.'
              : 'Fill in the details to display a new product in your shop.'}
          </p>
        </div>
      </div>

      <form className="admin-card product-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="prod-name">Product Name</label>
          <input
            id="prod-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Organic Bridal Henna Cone"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="prod-cat">Category</label>
            <select
              id="prod-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              {customCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="prod-tag">Badge (optional)</label>
            <input
              id="prod-tag"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="e.g. Bestseller"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="prod-oldprice">Old Price (optional)</label>
          <input
            id="prod-oldprice"
            type="number"
            min="0"
            value={oldPrice}
            onChange={(e) => setOldPrice(e.target.value)}
            placeholder="e.g. 499"
          />
        </div>

        <div className="admin-subcard">
          <div>
            <strong>Product Sizes &amp; Prices (required)</strong>
            <small>
              Add each available size with its own selling price. Customers will
              choose a size before adding to their bag.
            </small>
          </div>

          <div className="form-row">
            <input
              type="number"
              min="0.01"
              step="any"
              placeholder="Quantity (e.g. 50)"
              value={sizeQuantity}
              onChange={(e) => setSizeQuantity(e.target.value)}
            />
            <select
              value={sizeUnit}
              onChange={(e) => setSizeUnit(e.target.value)}
              aria-label="Measurement unit"
            >
              {SIZE_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>

          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Price for this size (₹)"
            value={sizePrice}
            onChange={(e) => setSizePrice(e.target.value)}
          />

          <button
            type="button"
            className="button outline"
            onClick={handleAddSize}
          >
            <Plus size={15} /> Add size and price
          </button>

          {productSizes.length > 0 && (
            <div className="admin-size-list">
              {productSizes.map((size, index) => (
                <div
                  key={`${size.label || size.quantity}-${index}`}
                  className="admin-size-row"
                >
                  <strong>
                    {size.label || `${size.quantity} ${size.unit}`}
                  </strong>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={size.price ?? ''}
                    onChange={(e) =>
                      setProductSizes((current) =>
                        current.map((item, idx) =>
                          idx === index ? { ...item, price: e.target.value } : item
                        )
                      )
                    }
                    aria-label={`Price for ${size.label || size.quantity}`}
                  />
                  <button
                    type="button"
                    className="admin-icon-btn danger"
                    onClick={() =>
                      setProductSizes((current) =>
                        current.filter((_, idx) => idx !== index)
                      )
                    }
                    aria-label="Remove size"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-subcard admin-image-upload">
          <div>
            <strong>Product Image</strong>
            <small>
              {isEditing
                ? 'Choose a new image only if you want to replace the current one.'
                : 'Choose an image from your device (PNG, JPG, WEBP or GIF, max 5 MB).'}
            </small>
          </div>

          {imagePreview && (
            <img
              src={imagePreview}
              alt="Product preview"
              className="admin-upload-preview"
            />
          )}

          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            required={!isEditing && !imagePreview}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (!file.type.startsWith('image/')) {
                e.target.value = '';
                Swal.fire({
                  title: 'Invalid file',
                  text: 'Please choose an image file.',
                  icon: 'warning',
                  confirmButtonColor: '#294b38',
                });
                return;
              }
              if (file.size > 5 * 1024 * 1024) {
                e.target.value = '';
                Swal.fire({
                  title: 'Image is too large',
                  text: 'Please choose an image smaller than 5 MB.',
                  icon: 'warning',
                  confirmButtonColor: '#294b38',
                });
                return;
              }
              setImageFile(file);
              setImagePreview(URL.createObjectURL(file));
            }}
          />
        </div>

        <label className="admin-checkbox-card">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
          />
          <span>
            <strong>In stock</strong>
            <small>Untick this when the product is unavailable.</small>
          </span>
        </label>

        <div className="admin-subcard">
          <label className="admin-checkbox-inline">
            <input
              type="checkbox"
              checked={bulkDiscountEnabled}
              onChange={(e) => setBulkDiscountEnabled(e.target.checked)}
            />
            <span>
              <strong>Enable bulk order discount</strong>
              <small>Optional offer for customers buying multiple quantities.</small>
            </span>
          </label>

          <div className="form-row">
            <input
              type="number"
              min="1"
              placeholder="Minimum quantity"
              value={bulkMinimumQuantity}
              onChange={(e) => setBulkMinimumQuantity(e.target.value)}
            />
            <input
              type="number"
              min="0"
              placeholder="Discount amount (₹)"
              value={bulkDiscountAmount}
              onChange={(e) => setBulkDiscountAmount(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="prod-desc">Short Description</label>
          <textarea
            id="prod-desc"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Describe ingredients, usage, and care..."
            rows={4}
          />
        </div>

        <div className="form-actions">
          <button className="button dark" type="submit" disabled={saving}>
            <Save size={16} />
            {saving
              ? 'Saving...'
              : isEditing
                ? 'Update Product'
                : 'Save Product'}
          </button>
          <Link to="/admin/products" className="button outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
