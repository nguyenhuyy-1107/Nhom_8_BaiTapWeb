import { configureStore } from '@reduxjs/toolkit';
import products from './productsSlice';
import settings, { CITY_KEY } from './settingsSlice';
import cart from './cartSlice';

const store = configureStore({ reducer: { products, settings, cart } });

let lastCity = store.getState().settings.city;
store.subscribe(() => {
  const { city } = store.getState().settings;
  if (city === lastCity) return;
  lastCity = city;
  try { localStorage.setItem(CITY_KEY, city); } catch {}
});

export default store;
