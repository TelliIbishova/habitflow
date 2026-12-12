import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/app/store";
import type { User } from "@/features/auth/authSlice";

interface AuthResponse {
  token: string;
  user: User;
}

export interface Habit {
  id: string;
  title: string;
  description: string;
  color: string;
  icon: string;
  doneToday: boolean;
  currentStreak: number;
  longestStreak: number;
  totalDone: number;
}

export interface HabitInput {
  title: string;
  description?: string;
  color?: string;
  icon?: string;
  isArchived?: boolean;
}

export interface Stats {
  habitCount: number;
  totalLogs: number;
  last30Days: { date: string; count: number }[];
}

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Habit", "Stats"],
  endpoints: (builder) => ({
    // ---- Auth ----
    login: builder.mutation<AuthResponse, { email: string; password: string }>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
    register: builder.mutation<
      AuthResponse,
      { name: string; email: string; password: string }
    >({
      query: (body) => ({ url: "/auth/register", method: "POST", body }),
    }),
    getMe: builder.query<{ user: User }, void>({
      query: () => "/auth/me",
    }),

    // ---- Habits ----
    getHabits: builder.query<Habit[], void>({
      query: () => "/habits",
      providesTags: ["Habit"],
    }),
    createHabit: builder.mutation<unknown, HabitInput>({
      query: (body) => ({ url: "/habits", method: "POST", body }),
      invalidatesTags: ["Habit", "Stats"],
    }),
    updateHabit: builder.mutation<unknown, { id: string } & HabitInput>({
      query: ({ id, ...body }) => ({
        url: `/habits/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Habit", "Stats"],
    }),
    deleteHabit: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/habits/${id}`, method: "DELETE" }),
      invalidatesTags: ["Habit", "Stats"],
    }),
    checkHabit: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/habits/${id}/check`, method: "POST" }),
      invalidatesTags: ["Habit", "Stats"],
    }),

    // ---- Stats ----
    getStats: builder.query<Stats, void>({
      query: () => "/habits/stats",
      providesTags: ["Stats"],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetMeQuery,
  useGetHabitsQuery,
  useCreateHabitMutation,
  useUpdateHabitMutation,
  useDeleteHabitMutation,
  useCheckHabitMutation,
  useGetStatsQuery,
} = api;