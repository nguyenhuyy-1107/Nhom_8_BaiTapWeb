import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../api';

const query = params => new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();

export const fetchProducts = createAsyncThunk('products/fetch', ({ params }, { signal }) => api(`/products?${query(params)}`, { signal }));
export const fetchFeatured = createAsyncThunk('products/featured', () => api('/products/featured'));
export const fetchCategories = createAsyncThunk('products/categories', () => api('/categories'));

const slice = createSlice({
  name: 'products',
  initialState: {
    items: [], total: 0, page: 1, pages: 0, status: 'idle', appending: false, error: null, currentRequest: null,
    featured: [], featuredStatus: 'idle',
    categories: [],
  },
  reducers: {},
  extraReducers: b => {
    b.addCase(fetchProducts.pending, (s, a) => {
      s.status = 'loading'; s.error = null; s.currentRequest = a.meta.requestId; s.appending = Boolean(a.meta.arg.append);
    });
    b.addCase(fetchProducts.fulfilled, (s, a) => {
      if (a.meta.requestId !== s.currentRequest) return;
      s.items = a.meta.arg.append ? [...s.items, ...a.payload.items] : a.payload.items;
      Object.assign(s, { total: a.payload.total, page: a.payload.page, pages: a.payload.pages, status: 'succeeded', appending: false });
    });
    b.addCase(fetchProducts.rejected, (s, a) => {
      if (a.meta.requestId !== s.currentRequest) return;
      s.status = 'failed'; s.appending = false; s.error = a.error.message;
    });
    b.addCase(fetchFeatured.pending, s => { s.featuredStatus = 'loading'; });
    b.addCase(fetchFeatured.fulfilled, (s, a) => { s.featured = a.payload; s.featuredStatus = 'succeeded'; });
    b.addCase(fetchFeatured.rejected, s => { s.featuredStatus = 'failed'; });
    b.addCase(fetchCategories.fulfilled, (s, a) => { s.categories = a.payload; });
  },
});

export default slice.reducer;
