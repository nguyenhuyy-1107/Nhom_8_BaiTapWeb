// Quy định bán hàng dùng chung. Phải khớp với client/src/pages/Cart.jsx và Checkout.jsx
// (client chỉ dùng để hiển thị trước, còn số tiền thật luôn do server tính lại).

const FREE_SHIP_THRESHOLD = 500000;
const BASE_SHIP_FEE = 30000;

const COUPONS = {
  HHSALE: subtotal => Math.min(Math.round(subtotal * 0.05), 200000),
  HH50: subtotal => (subtotal >= 500000 ? 50000 : 0),
};

const CITY_NAMES = { hn: 'Hà Nội', hcm: 'TP. Hồ Chí Minh' };

const ORDER_STATUS = {
  PENDING: 'Đang xử lý',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao',
  DELIVERED: 'Đã giao',
  CANCELED: 'Đã hủy',
};

// Trạng thái hiện tại -> các trạng thái admin được phép chuyển sang
const STATUS_FLOW = {
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.CONFIRMED, ORDER_STATUS.CANCELED],
  [ORDER_STATUS.CONFIRMED]: [ORDER_STATUS.SHIPPING, ORDER_STATUS.CANCELED],
  [ORDER_STATUS.SHIPPING]: [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELED],
  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.CANCELED]: [],
};

const shippingFeeFor = subtotal => (subtotal === 0 || subtotal >= FREE_SHIP_THRESHOLD ? 0 : BASE_SHIP_FEE);

module.exports = { FREE_SHIP_THRESHOLD, BASE_SHIP_FEE, COUPONS, CITY_NAMES, ORDER_STATUS, STATUS_FLOW, shippingFeeFor };
