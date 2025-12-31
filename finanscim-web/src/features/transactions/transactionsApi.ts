import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../../app/baseApi';
import type { ApiResult, PaginatedList, Transaction, TransactionType } from '../../types';

interface GetTransactionsParams {
  startDate?: string;
  endDate?: string;
  type?: TransactionType;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}

export const transactionsApi = createApi({
  reducerPath: 'transactionsApi',
  baseQuery,
  tagTypes: ['Transactions'],
  endpoints: (builder) => ({
    getTransactions: builder.query<ApiResult<PaginatedList<Transaction>>, GetTransactionsParams>({
      query: (params) => ({
        url: '/transactions',
        params,
      }),
      providesTags: ['Transactions'],
    }),
    createTransaction: builder.mutation<
      ApiResult<Transaction>,
      {
        amount: number;
        description?: string;
        date: string;
        type: TransactionType;
        categoryId: string;
      }
    >({
      query: (data) => ({
        url: '/transactions',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Transactions'],
    }),
    updateTransaction: builder.mutation<
      ApiResult<Transaction>,
      {
        id: string;
        amount: number;
        description?: string;
        date: string;
        categoryId: string;
      }
    >({
      query: ({ id, ...data }) => ({
        url: `/transactions/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Transactions'],
    }),
    deleteTransaction: builder.mutation<ApiResult<boolean>, string>({
      query: (id) => ({
        url: `/transactions/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Transactions'],
    }),
  }),
});

export const {
  useGetTransactionsQuery,
  useCreateTransactionMutation,
  useUpdateTransactionMutation,
  useDeleteTransactionMutation,
} = transactionsApi;
