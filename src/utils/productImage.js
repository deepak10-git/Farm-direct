/**
 * Helpers for safely resolving a product's own image URL(s) without cross-product
 * list-order assumptions or misleading fallback crop imagery.
 */

const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
  <rect width="400" height="300" fill="#F0F5EC"/>
  <circle cx="200" cy="128" r="46" fill="#DCFCE7" stroke="#86EFAC" stroke-width="2"/>
  <path d="M180 144c8-28 32-44 52-44-2 24-16 44-42 50-4 1-8 0-10-6z" fill="#166534" opacity="0.88"/>
  <path d="M184 146c10-12 22-22 36-30" stroke="#F0F5EC" stroke-width="3" stroke-linecap="round" fill="none"/>
  <text x="200" y="205" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600" fill="#166534">Produce Photo Unavailable</text>
</svg>`;

export const PRODUCT_PLACEHOLDER_IMAGE = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(PLACEHOLDER_SVG)}`;

/**
 * Extracts valid image URLs belonging strictly to the given product record.
 */
export function getProductImages(product) {
  if (!product) return [];

  const fromImages = Array.isArray(product.images)
    ? product.images.filter((url) => typeof url === 'string' && url.trim().length > 0)
    : [];

  if (fromImages.length > 0) {
    return fromImages;
  }

  return [product.image, product.imageUrl].filter(
    (url) => typeof url === 'string' && url.trim().length > 0
  );
}

/**
 * Returns the primary image URL from a product's own record, or a neutral placeholder.
 */
export function getProductPrimaryImage(product) {
  return getProductImages(product)[0] || PRODUCT_PLACEHOLDER_IMAGE;
}

/**
 * Replaces a broken image URL with the neutral produce placeholder once.
 */
export function handleProductImageError(event) {
  const img = event.currentTarget;
  if (!img || img.src === PRODUCT_PLACEHOLDER_IMAGE) return;
  img.onerror = null;
  img.src = PRODUCT_PLACEHOLDER_IMAGE;
}
