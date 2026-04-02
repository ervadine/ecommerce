
// store/index.js
import { configureStore } from '@reduxjs/toolkit';
import { combineReducers } from 'redux';
import { persistReducer, persistStore } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import autoMergeLevel2 from 'redux-persist/lib/stateReconciler/autoMergeLevel2';

import authReducer from './redux/authSlice';
import categoryReducer from './redux/categorySlice';
import brandReducer from './redux/brandSlice';
import cartReducer from './redux/cartSlice';
import orderReducer from './redux/orderSlice';
import reviewReducer from './redux/reviewSlice';
import companyReducer from './redux/companySlice';
import productReducer from './redux/productSlice';
import messageReducer from './redux/messageSlice'; // Import message slice



// Persist config
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  stateReconciler: autoMergeLevel2,
  whitelist: ['auth', 'matches'],
  blacklist: ['profile', 'users', 'conversations', 'messages'], // Add messages here
};

const rootReducer = combineReducers({
  auth: authReducer,
    categories: categoryReducer,
    brands: brandReducer,
    cart: cartReducer,
    orders: orderReducer,
    reviews: reviewReducer,
    company: companyReducer,
    products: productReducer,
    messages: messageReducer, // Add message reducer
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: false,
    }),
});

export const persistor = persistStore(store);