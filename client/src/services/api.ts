import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/app/store";
import { logout, type User } from "@/features/auth/authSlice";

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
  category: string;
  isPrivate: boolean;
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
  isPrivate?: boolean;
  category?: string;
}

export interface Stats {
  habitCount: number;
  totalLogs: number;
  last30Days: { date: string; count: number }[];
  last120Days: { date: string; count: number }[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isBlocked: boolean;
  createdAt: string;
  habitCount: number;
}

export interface AdminStats {
  userCount: number;
  blockedCount: number;
  habitCount: number;
  logCount: number;
  last7Days: { date: string; count: number }[];
}

export interface Template {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
}

export interface TemplateInput {
  title: string;
  description?: string;
  category?: string;
  icon?: string;
}

export interface LeaderboardRow {
  id: string;
  name: string;
  habitCount: number;
  doneToday: number;
  bestStreak: number;
  weekCount: number;
  totalDone: number;
  isMe: boolean;
}

export interface PublicHabit {
  id: string;
  title: string;
  icon: string;
  color: string;
  category: string;
  doneToday: boolean;
  currentStreak: number;
  longestStreak: number;
  totalDone: number;
}

export interface PublicProfile {
  id: string;
  name: string;
  joinedAt: string;
  habits: PublicHabit[];
  last120Days: { date: string; count: number }[];
}
const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

// 401 gələndə (token bitib) istifadəçini avtomatik çıxar
const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  const url = typeof args === "string" ? args : args.url;
  const isAuthRoute = url === "/auth/login" || url === "/auth/register";

  if (result.error?.status === 401 && !isAuthRoute) {
    api.dispatch(logout());
  }
  return result;
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["Habit", "Stats", "AdminUser", "AdminStats", "Template", "Community"],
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
      invalidatesTags: ["Habit", "Stats", "Community" ],
    }),
    updateHabit: builder.mutation<unknown, { id: string } & HabitInput>({
      query: ({ id, ...body }) => ({
        url: `/habits/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Habit", "Stats", "Community"],
    }),
    deleteHabit: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/habits/${id}`, method: "DELETE" }),
      invalidatesTags: ["Habit", "Stats", "Community"],
    }),
    checkHabit: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/habits/${id}/check`, method: "POST" }),
      invalidatesTags: ["Habit", "Stats", "Community"],
    }),

    // ---- Stats ----
    getStats: builder.query<Stats, void>({
      query: () => "/habits/stats",
      providesTags: ["Stats"],
    }),

    // ---- Admin ----
    getAdminStats: builder.query<AdminStats, void>({
      query: () => "/admin/stats",
      providesTags: ["AdminStats"],
    }),
    getAdminUsers: builder.query<AdminUser[], void>({
      query: () => "/admin/users",
      providesTags: ["AdminUser"],
    }),
    updateAdminUser: builder.mutation<
      unknown,
      { id: string; role?: "user" | "admin"; isBlocked?: boolean }
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/users/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["AdminUser", "AdminStats"],
    }),
    deleteAdminUser: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/admin/users/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminUser", "AdminStats"],
    }),

    // ---- Templates ----
    getTemplates: builder.query<Template[], void>({
      query: () => "/templates",
      providesTags: ["Template"],
    }),
    createTemplate: builder.mutation<unknown, TemplateInput>({
      query: (body) => ({ url: "/templates", method: "POST", body }),
      invalidatesTags: ["Template"],
    }),
    updateTemplate: builder.mutation<unknown, { id: string } & TemplateInput>({
      query: ({ id, ...body }) => ({
        url: `/templates/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Template"],
    }),
    deleteTemplate: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/templates/${id}`, method: "DELETE" }),
      invalidatesTags: ["Template"],
    }),
        // ---- Community ----
    updateProfile: builder.mutation<{ user: User }, { isPublic: boolean }>({
      query: (body) => ({ url: "/auth/profile", method: "PATCH", body }),
      invalidatesTags: ["Community"],
    }),
    getLeaderboard: builder.query<LeaderboardRow[], void>({
      query: () => "/community/leaderboard",
      providesTags: ["Community"],
    }),
    getPublicProfile: builder.query<PublicProfile, string>({
      query: (id) => `/community/users/${id}`,
      providesTags: ["Community"],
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
  useGetAdminStatsQuery,
  useGetAdminUsersQuery,
  useUpdateAdminUserMutation,
  useDeleteAdminUserMutation,
  useGetTemplatesQuery,
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useDeleteTemplateMutation,
  useUpdateProfileMutation,
  useGetLeaderboardQuery,
  useGetPublicProfileQuery,
} = api;