import { createSlice } from '@reduxjs/toolkit';

export const CART_KEY = 'hh-cart';
export const ORDERS_KEY = 'hh-orders';

const loadArray = key => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const slice = createSlice({
  name: 'cart',
  initialState: {
    items: loadArray(CART_KEY),
    orders: loadArray(ORDERS_KEY),
  },
  reducers: {
    addItem(state, { payload }) {
      const addQty = Math.max(1, Number(payload.qty) || 1);
      const found = state.items.find(i => i.id === payload.id);
      if (found) {
        const nextQty = found.qty + addQty;
        found.qty = payload.maxStock ? Math.min(nextQty, payload.maxStock) : Math.min(nextQty, 99);
        found.price = Number(payload.price) || found.price;
        if (payload.oldPrice !== undefined) found.oldPrice = Number(payload.oldPrice) || 0;
        if (payload.image) found.image = payload.image;
        if (payload.stock) found.stock = payload.stock;
      } else {
        state.items.push({
          id: payload.id,
          name: payload.name,
          brand: payload.brand || '',
          price: Number(payload.price) || 0,
          oldPrice: Number(payload.oldPrice) || 0,
          image: payload.image || '',
          stock: payload.stock || null,
          qty: payload.maxStock ? Math.min(addQty, payload.maxStock) : Math.min(addQty, 99),
        });
      }
    },
    updateQty(state, { payload }) {
      const { id, qty, max } = payload;
      const num = Number(qty);
      if (!Number.isFinite(num) || num <= 0) {
        state.items = state.items.filter(i => i.id !== id);
        return;
      }
      const found = state.items.find(i => i.id === id);
      if (found) {
        const limit = max && max > 0 ? max : 99;
        found.qty = Math.min(Math.max(1, Math.floor(num)), limit);
      }
    },
    removeItem(state, { payload: id }) {
      state.items = state.items.filter(i => i.id !== id);
    },
    clearCart(state) {
      state.items = [];
    },
    placeOrder(state, { payload }) {
      const order = {
        id: payload.id || `DH${Date.now().toString().slice(-6)}`,
        createdAt: new Date().toISOString(),
        paymentMethod: 'COD',
        status: 'Đang xử lý',
        userEmail: payload.userEmail || null,
        customer: payload.customer,
        items: payload.items,
        subtotal: payload.subtotal,
        shippingFee: payload.shippingFee,
        discountAmount: payload.discountAmount || 0,
        couponCode: payload.couponCode || '',
        total: payload.total,
      };
      state.orders.unshift(order);
      state.items = [];
    },
    cancelOrder(state, { payload: id }) {
      const order = state.orders.find(o => o.id === id);
      if (order && order.status === 'Đang xử lý') {
        order.status = 'Đã hủy';
      }
    },
  },
});

export const { addItem, updateQty, removeItem, clearCart, placeOrder, cancelOrder } = slice.actions;
export const selectCartCount = s => s.cart.items.reduce((sum, i) => sum + i.qty, 0);
export const selectCartSubtotal = s => s.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
export default slice.reducer;