import { createSlice } from '@reduxjs/toolkit';

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    loading: false,
  },
  reducers: {
    ShowLoader: (state) => {
      state.loading = true;
    },
    HideLoader: (state) => {
      state.loading = false;
    },
  },
});

export const { ShowLoader, HideLoader } = settingsSlice.actions;
export default settingsSlice.reducer;
