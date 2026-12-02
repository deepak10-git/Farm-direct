export const UPI_PAYMENT_METHOD_ID = 'UPI Direct (Simulated)';
export const UPI_PAYMENT_METHOD_TITLE = 'Instant UPI / QR Transfer (Simulated)';
export const UPI_PAYEE_ID = '8431359179@ibl';
export const UPI_PAYEE_NAME = 'FarmDirect';

const PENDING_UPI_ORDER_KEY = 'farmdirect_pending_upi_order_v1';
const UPI_ORDERS_MAP_KEY = 'farmdirect_upi_orders_map_v1';
const CHECKOUT_DRAFT_PREFIX = 'farmdirect_checkout_draft_v1_';

/**
 * Formats a positive numeric amount cleanly for UPI payment URIs.
 * Returns null if the amount is unavailable or not a positive number.
 */
export function formatUpiAmount(amount) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return null;
  }
  return Number.isInteger(numericAmount)
    ? String(numericAmount)
    : numericAmount.toFixed(2);
}

/**
 * Builds a standard UPI payment URI (upi://pay?...) using the fixed payee VPA
 * and dynamic order metadata. Keeps the '@' in the UPI ID unencoded for broad
 * UPI app compatibility.
 */
export function buildUpiPaymentUri({
  upiId = UPI_PAYEE_ID,
  payeeName = UPI_PAYEE_NAME,
  amount,
  orderId,
  note
} = {}) {
  const queryParts = [
    `pa=${upiId}`,
    `pn=${encodeURIComponent(payeeName)}`,
    'cu=INR'
  ];

  if (orderId) {
    const cleanOrderId = String(orderId).trim();
    queryParts.push(`tr=${encodeURIComponent(cleanOrderId)}`);
    queryParts.push(
      `tn=${encodeURIComponent(note || `FarmDirect Order ${cleanOrderId}`)}`
    );
  } else if (note) {
    queryParts.push(`tn=${encodeURIComponent(note)}`);
  }

  const formattedAmount = formatUpiAmount(amount);
  if (formattedAmount !== null) {
    queryParts.push(`am=${formattedAmount}`);
  }

  return `upi://pay?${queryParts.join('&')}`;
}

function safeReadJson(storage, key, fallback = null) {
  try {
    if (!storage) return fallback;
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error(`Failed reading ${key}:`, err);
    return fallback;
  }
}

function safeWriteJson(storage, key, value) {
  try {
    if (!storage) return;
    storage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed writing ${key}:`, err);
  }
}

function safeRemove(storage, key) {
  try {
    if (!storage) return;
    storage.removeItem(key);
  } catch (err) {
    console.error(`Failed removing ${key}:`, err);
  }
}

/**
 * Persists a pending UPI order across both sessionStorage and localStorage so
 * browser refresh and back/forward navigation retain order details reliably.
 */
export function savePendingUpiOrder(order) {
  if (!order || !order.id) return;

  if (typeof window === 'undefined') return;

  safeWriteJson(window.sessionStorage, PENDING_UPI_ORDER_KEY, order);
  safeWriteJson(window.localStorage, PENDING_UPI_ORDER_KEY, order);

  const existingMap = safeReadJson(window.localStorage, UPI_ORDERS_MAP_KEY, {}) || {};
  existingMap[order.id] = order;
  safeWriteJson(window.localStorage, UPI_ORDERS_MAP_KEY, existingMap);
}

/**
 * Retrieves a stored UPI order by ID (or the latest pending UPI order if no ID
 * is supplied).
 */
export function getStoredUpiOrder(orderId) {
  if (typeof window === 'undefined') return null;

  if (orderId) {
    const map = safeReadJson(window.localStorage, UPI_ORDERS_MAP_KEY, {}) || {};
    if (map[orderId]) {
      return map[orderId];
    }

    const sessionLatest = safeReadJson(window.sessionStorage, PENDING_UPI_ORDER_KEY, null);
    if (sessionLatest?.id === orderId) {
      return sessionLatest;
    }

    const localLatest = safeReadJson(window.localStorage, PENDING_UPI_ORDER_KEY, null);
    if (localLatest?.id === orderId) {
      return localLatest;
    }

    return null;
  }

  return (
    safeReadJson(window.sessionStorage, PENDING_UPI_ORDER_KEY, null) ||
    safeReadJson(window.localStorage, PENDING_UPI_ORDER_KEY, null)
  );
}

/**
 * Removes an unconfirmed pending UPI order from UPI storage (used when a user
 * returns to checkout and replaces or cancels the draft submission).
 */
export function removeStoredUpiOrder(orderId) {
  if (typeof window === 'undefined' || !orderId) return;

  const map = safeReadJson(window.localStorage, UPI_ORDERS_MAP_KEY, {}) || {};
  if (map[orderId]) {
    delete map[orderId];
    safeWriteJson(window.localStorage, UPI_ORDERS_MAP_KEY, map);
  }

  const sessionLatest = safeReadJson(window.sessionStorage, PENDING_UPI_ORDER_KEY, null);
  if (sessionLatest?.id === orderId) {
    safeRemove(window.sessionStorage, PENDING_UPI_ORDER_KEY);
  }

  const localLatest = safeReadJson(window.localStorage, PENDING_UPI_ORDER_KEY, null);
  if (localLatest?.id === orderId) {
    safeRemove(window.localStorage, PENDING_UPI_ORDER_KEY);
  }
}

export function saveCheckoutDraft(cropId, draft) {
  if (typeof window === 'undefined' || !cropId) return;
  safeWriteJson(window.sessionStorage, `${CHECKOUT_DRAFT_PREFIX}${cropId}`, draft);
}

export function getCheckoutDraft(cropId) {
  if (typeof window === 'undefined' || !cropId) return null;
  return safeReadJson(window.sessionStorage, `${CHECKOUT_DRAFT_PREFIX}${cropId}`, null);
}

export function clearCheckoutDraft(cropId) {
  if (typeof window === 'undefined' || !cropId) return;
  safeRemove(window.sessionStorage, `${CHECKOUT_DRAFT_PREFIX}${cropId}`);
}
