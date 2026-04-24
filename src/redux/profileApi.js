import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const profileApi = createApi({
  reducerPath: 'profileApi',
  baseQuery,
  tagTypes: ['User'],
  endpoints: (builder) => ({
    getProfile: builder.query({
      query: () => '/auth/profile',
      providesTags: (result) => {
        const userId = result?._id;
        return userId ? [{ type: 'User', id: userId }] : [{ type: 'User', id: 'current' }];
      },
    }),
    updateProfile: builder.mutation({
      query: (formData) => ({
        url: '/auth/profile',
        method: 'PUT',
        body: formData,
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
} = profileApi;
