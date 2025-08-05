import { configureStore } from '@reduxjs/toolkit';
import productReducer from './state-slice/productSlice';
import settingsReducer from './state-slice/settingsSlice';

export const store = configureStore({
  reducer: {
    product: productReducer,
    settings: settingsReducer,
  },
});
