import { createSlice } from '@reduxjs/toolkit';
import { CITIES } from '../utils/format';

const KEY = 'hh-city';
const THEME = 'hh-theme';

const loadCity = () => {
  try {
    const c = localStorage.getItem(KEY);
    return CITIES[c] ? c : 'hn';
  } catch {
    return 'hn';
  }
};

const loadTheme = () => {
  try {
    const t = localStorage.getItem(THEME);
    if (t === 'light' || t === 'dark') return t;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

const slice = createSlice({
  name: 'settings',
  initialState: { city: loadCity(), theme: loadTheme() },
  reducers: {
    setCity(state, { payload }) {
      if (CITIES[payload]) state.city = payload;
    },
    setTheme(state, { payload }) {
      if (payload === 'light' || payload === 'dark') state.theme = payload;
    },
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
  },
});

export const { setCity, setTheme, toggleTheme } = slice.actions;
export const CITY_KEY = KEY;
export const THEME_KEY = THEME;
export default slice.reducer;