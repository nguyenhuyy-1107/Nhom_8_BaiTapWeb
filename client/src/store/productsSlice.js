import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api';

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ params = {}, append = false } = {}, { rejectWithValue }) => {
    try {
      const searchParams = new URLSearchParams();

      Object.entries(params).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach(val => val && searchParams.append(key, val));
        } else if (value !== undefined && value !== null && value !== '') {
          searchParams.set(key, value);
        }
      });

      const queryString = searchParams.toString();
      const endpoint = queryString ? `/products?${queryString}` : '/products';
      
      const data = await api(endpoint);
      return { data, append };
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message || 'Không thể tải danh sách sản phẩm');
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const data = await api('/categories');
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message || 'Không thể tải danh mục');
    }
  }
);

export const fetchFeatured = createAsyncThunk(
  'products/fetchFeatured',
  async (_, { rejectWithValue }) => {
    try {
      const data = await api('/products/featured');
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message || 'Không thể tải sản phẩm nổi bật');
    }
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    featured: [],
    total: 0,
    page: 1,
    pages: 1,
    categories: [],
    status: 'idle',
    appending: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Lấy danh sách sản phẩm & bộ lọc
      .addCase(fetchProducts.pending, (state, action) => {
        if (action.meta.arg?.append) {
          state.appending = true;
        } else {
          state.status = 'loading';
        }
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        const { items = [], total = 0, page = 1, pages = 1 } = action.payload.data || {};
        state.status = 'succeeded';
        state.appending = false;
        state.total = total;
        state.page = page;
        state.pages = pages;
        if (action.payload.append) {
          state.items = [...state.items, ...items];
        } else {
          state.items = items;
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.appending = false;
        state.error = action.payload;
      })
      // Lấy danh mục
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload || [];
      })
      // Lấy sản phẩm nổi bật cho Trang chủ
      .addCase(fetchFeatured.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchFeatured.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.featured = action.payload || [];
      })
      .addCase(fetchFeatured.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export default productsSlice.reducer;
