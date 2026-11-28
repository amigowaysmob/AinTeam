// src/store/store.js

import { configureStore, createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    profile: {},
    siteDetails: {},
    profileDetails: {},
    token: null,
    SidebarMenu: null,

    // NEW
    serverDown: false,
    serverMessage: '',
  },

  reducers: {
    updateProfile: (state, action) => {
      state.profile = action.payload;
    },

    setProfileDetails: (state, action) => {
      state.profileDetails = action.payload;
    },

    setTokens: (state, action) => {
      state.token = action.payload;
    },

    setSiteDetails: (state, action) => {
      state.siteDetails = action.payload;
    },

    setSidebarMenu: (state, action) => {
      state.SidebarMenu = action.payload;
    },

    // NEW
    setServerDown: (state, action) => {
      state.serverDown = action.payload;
    },

    // OPTIONAL
    setServerMessage: (state, action) => {
      state.serverMessage = action.payload;
    },
  },
});

export const {
  updateProfile,
  setProfileDetails,
  setTokens,
  setSiteDetails,
  setSidebarMenu,

  // NEW
  setServerDown,
  setServerMessage,
} = authSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
  },
});