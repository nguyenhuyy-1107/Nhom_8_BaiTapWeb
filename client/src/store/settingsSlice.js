import { createSlice } from '@reduxjs/toolkit';
import { CITIES } from '../utils/format';

const KEY = 'hh-city';
const load = () => { try { const c = localStorage.getItem(KEY); return CITIES[c] ? c : 'hn'; } catch { return 'hn'; } };

const slice = createSlice({
  name: 'settings',
  initialState: { city: load() },
  reducers: { setCity(state, { payload }) { if (CITIES[payload]) state.city = payload; } },
});

export const { setCity } = slice.actions;
export const CITY_KEY = KEY;
export default slice.reducer;
