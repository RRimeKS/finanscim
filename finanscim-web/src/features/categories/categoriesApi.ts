import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../../app/baseApi';
import type { ApiResult, Category, TransactionType } from '../../types';

export const categoriesApi = createApi({
  reducerPath: 'categoriesApi',
  baseQuery,
  tagTypes: ['Categories'],
  endpoints: (builder) => ({
    getCategories: builder.query<ApiResult<Category[]>, TransactionType | undefined>({
      query: (type) => ({
        url: '/categories',
        params: type !== undefined ? { type } : undefined,
      }),
      providesTags: ['Categories'],
    }),
    createCategory: builder.mutation<
      ApiResult<Category>,
      { name: string; type: TransactionType; icon?: string; color?: string }
    >({
      query: (data) => ({
        url: '/categories',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Categories'],
    }),
    updateCategory: builder.mutation<
      ApiResult<Category>,
      { id: string; name: string; icon?: string; color?: string }
    >({
      query: ({ id, ...data }) => ({
        url: `/categories/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Categories'],
    }),
    deleteCategory: builder.mutation<ApiResult<boolean>, string>({
      query: (id) => ({
        url: `/categories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Categories'],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApi;
