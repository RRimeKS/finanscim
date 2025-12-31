import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../../app/baseApi';
import type { ApiResult, Budget } from '../../types';

export const budgetsApi = createApi({
  reducerPath: 'budgetsApi',
  baseQuery,
  tagTypes: ['Budgets'],
  endpoints: (builder) => ({
    getBudgets: builder.query<ApiResult<Budget[]>, { month: number; year: number }>({
      query: (params) => ({
        url: '/budgets',
        params,
      }),
      providesTags: ['Budgets'],
    }),
    setBudget: builder.mutation<
      ApiResult<Budget>,
      { categoryId: string; amount: number; month: number; year: number }
    >({
      query: (data) => ({
        url: '/budgets',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Budgets'],
    }),
  }),
});

export const { useGetBudgetsQuery, useSetBudgetMutation } = budgetsApi;
