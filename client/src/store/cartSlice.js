import { createSlice } from '@reduxjs/toolkit';

const slice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    addItem(state, { payload }) {
      const found = state.items.find(i => i.id === payload.id);
      if (found) found.qty += 1;
      else state.items.push({ id: payload.id, name: payload.name, price: payload.price, image: payload.image, qty: 1 });
    },
    removeItem(state, { payload: id }) { state.items = state.items.filter(i => i.id !== id); },
    clearCart(state) { state.items = []; },
  },
});

export const { addItem, removeItem, clearCart } = slice.actions;
export default slice.reducer;
