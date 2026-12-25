import type { Tokens, User } from "@/types";
import { api } from "./client";

export interface RegisterInput { username: string; email: string; password: string; first_name: string; last_name: string }

export const login = (body: { username: string; password: string }) => api.anonymous<Tokens>("auth/login/", body);
export const register = (body: RegisterInput) => api.anonymous<Tokens & { user: User }>("auth/register/", body);
export const logout = (refresh: string) => api.post<void>("auth/logout/", { refresh });
export const getMe = () => api.get<User>("auth/me/");
export const updateMe = (body: Partial<User>) => api.patch<User>("auth/me/", body);
export const changePassword = (body: { old_password: string; new_password: string }) =>
  api.post<Tokens>("auth/change-password/", body);
