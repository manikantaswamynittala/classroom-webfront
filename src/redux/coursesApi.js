import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const coursesApi = createApi({
  reducerPath: 'coursesApi',
  baseQuery,
  tagTypes: ['Course', 'Doubt'],
  endpoints: (builder) => ({
    getCourses: builder.query({
      query: () => '/courses',
      providesTags: ['Course'],
    }),
    getCourse: builder.query({
      query: (id) => `/courses/${id}`,
      providesTags: ['Course'],
    }),
    createCourse: builder.mutation({
      query: (courseData) => ({
        url: '/courses',
        method: 'POST',
        body: courseData,
      }),
      invalidatesTags: ['Course'],
    }),
    updateCourse: builder.mutation({
      query: ({ id, ...courseData }) => ({
        url: `/courses/${id}`,
        method: 'PUT',
        body: courseData,
      }),
      invalidatesTags: ['Course'],
    }),
    deleteCourse: builder.mutation({
      query: (id) => ({
        url: `/courses/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Course'],
    }),
    getTeacherCourses: builder.query({
      query: () => '/courses/teacher/my',
      providesTags: ['Course'],
    }),
    getMyCourses: builder.query({
      query: () => '/courses/student/enrolled',
      providesTags: ['Course'],
    }),
    enrollInCourse: builder.mutation({
      query: (courseId) => ({
        url: `/courses/${courseId}/enroll`,
        method: 'POST',
      }),
      invalidatesTags: ['Course'],
    }),
    getDoubts: builder.query({
      query: (courseId) => `/courses/${courseId}/doubts`,
      providesTags: ['Doubt'],
    }),
    createDoubt: builder.mutation({
      query: ({ courseId, ...doubtData }) => ({
        url: `/courses/${courseId}/doubts`,
        method: 'POST',
        body: doubtData,
      }),
      invalidatesTags: ['Doubt'],
    }),
    replyToDoubt: builder.mutation({
      query: ({ doubtId, ...replyData }) => ({
        url: `/doubts/${doubtId}/replies`,
        method: 'POST',
        body: replyData,
      }),
      invalidatesTags: ['Doubt'],
    }),
  }),
});

export const {
  useGetCoursesQuery,
  useGetCourseQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  useGetTeacherCoursesQuery,
  useGetMyCoursesQuery,
  useEnrollInCourseMutation,
  useGetDoubtsQuery,
  useCreateDoubtMutation,
  useReplyToDoubtMutation,
} = coursesApi;
