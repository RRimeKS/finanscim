import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../../app/baseApi';
import type { ApiResult, Dashboard } from '../../types';

export const dashboardApi = createApi({
  reducerPath: 'dashboardApi',
  baseQuery,
  tagTypes: ['Dashboard'],
  endpoints: (builder) => ({
    getDashboard: builder.query<ApiResult<Dashboard>, { month?: number; year?: number }>({
      query: (params) => ({
        url: '/dashboard',
        params,
      }),
      providesTags: ['Dashboard'],
    }),
  }),
});

export const { useGetDashboardQuery } = dashboardApi;
