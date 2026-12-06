export const SIZE_UNITS = ['Inch','cm','meter', 'g', 'Small', 'Medium', 'Large', 'ml', 'mm', 'pcs','Litre','Kilo','Box',"Bundle",'pairs','roll'];

export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export const isMongoObjectId = (id) =>
  typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);

export const normalizeProduct = (product) => {
  const id = String(product._id || product.id || '');

  return {
    ...product,
    _id: id,
    id,
    desc: product.description ?? product.desc ?? '',
    inStock:
      typeof product.inStock === 'boolean'
        ? product.inStock
        : typeof product.stock === 'number'
          ? product.stock > 0
          : true,
    sizes: Array.isArray(product.sizes)
      ? product.sizes.map((size) => ({
          ...size,
          price: Number(size.price ?? product.price ?? 0),
          label: size.label || `${size.quantity} ${size.unit}`,
        }))
      : [],
  };
};

export const getStartingPrice = (product) => {
  const prices = (product?.sizes || [])
    .map((size) => Number(size.price))
    .filter((price) => Number.isFinite(price) && price > 0);

  return prices.length ? Math.min(...prices) : Number(product?.price) || 0;
};

export const getBulkDiscount = (item) => {
  if (!item?.bulkDiscountEnabled) return 0;

  const minimumQuantity = Number(item.bulkMinimumQuantity) || 0;
  const discountAmount = Number(item.bulkDiscountAmount) || 0;
  const originalTotal = Number(item.price) * Number(item.qty);

  if (minimumQuantity < 1 || Number(item.qty) < minimumQuantity) return 0;

  return Math.min(discountAmount, originalTotal);
};
