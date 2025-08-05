import { createSlice } from '@reduxjs/toolkit';
import productsData from '../../assets/productsData.json'; 

const productSlice = createSlice({
  name: 'product',
  initialState: {
    allProducts: [],
    filteredProducts: [], 
    total: 0,
    currentPage: 1,
    perPage: 10,
    loading: false,
    error: null,
  },
  reducers: {
    loadProductsFromLocal: (state) => {
      state.allProducts = productsData;
      state.filteredProducts = productsData;
      state.total = productsData.length;
      state.currentPage = 1;
      state.loading = false;
      state.error = null;
    },
    SetCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    SetPerPage: (state, action) => {
      state.perPage = action.payload;
      state.currentPage = 1; 
    },
    SetSearchTerm: (state, action) => {
      const term = action.payload.toLowerCase();
      if (!term) {
        state.filteredProducts = state.allProducts;
      } else {
        state.filteredProducts = state.allProducts.filter((product) =>
          product.title.toLowerCase().includes(term)
        );
      }
      state.total = state.filteredProducts.length;
      state.currentPage = 1;
    },
  },
});

export const { loadProductsFromLocal, SetCurrentPage, SetPerPage, SetSearchTerm } = productSlice.actions;
export default productSlice.reducer;
