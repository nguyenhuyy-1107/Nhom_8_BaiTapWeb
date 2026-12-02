import { configureStore } from '@reduxjs/toolkit';
import products from './productsSlice';
import settings, { CITY_KEY, THEME_KEY } from './settingsSlice';
import cart, { CART_KEY, ORDERS_KEY } from './cartSlice';

const store = configureStore({ reducer: { products, settings, cart } });

const applyTheme = theme => {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
  }
};

let prev = {
  city: store.getState().settings.city,
  theme: store.getState().settings.theme,
  items: store.getState().cart.items,
  orders: store.getState().cart.orders,
};

applyTheme(prev.theme);

store.subscribe(() => {
  const { settings: s, cart: c } = store.getState();

  if (s.city !== prev.city) {
    prev.city = s.city;
    try { localStorage.setItem(CITY_KEY, s.city); } catch {}
  }

  if (s.theme !== prev.theme) {
    prev.theme = s.theme;
    applyTheme(s.theme);
    try { localStorage.setItem(THEME_KEY, s.theme); } catch {}
  }

  if (c.items !== prev.items) {
    prev.items = c.items;
    try { localStorage.setItem(CART_KEY, JSON.stringify(c.items)); } catch {}
  }

  if (c.orders !== prev.orders) {
    prev.orders = c.orders;
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(c.orders)); } catch {}
  }
});

export default store;