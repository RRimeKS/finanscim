import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/authApi';
import { categoriesApi } from '../features/categories/categoriesApi';
import { transactionsApi } from '../features/transactions/transactionsApi';
import { dashboardApi } from '../features/dashboard/dashboardApi';
import { budgetsApi } from '../features/budgets/budgetsApi';
import authReducer from '../features/auth/authSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [categoriesApi.reducerPath]: categoriesApi.reducer,
    [transactionsApi.reducerPath]: transactionsApi.reducer,
    [dashboardApi.reducerPath]: dashboardApi.reducer,
    [budgetsApi.reducerPath]: budgetsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      categoriesApi.middleware,
      transactionsApi.middleware,
      dashboardApi.middleware,
      budgetsApi.middleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
