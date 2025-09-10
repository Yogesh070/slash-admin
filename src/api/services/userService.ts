import apiClient from "../apiClient";
import type { KickspaceUserInfo, UserToken } from "#/entity";

// Authentication Request Types
export interface LoginReq {
	email: string;
	password: string;
	remember_me?: boolean;
	totp_code?: string; // For 2FA
}

export interface RegisterReq {
	email: string;
	first_name: string;
	last_name: string;
	password: string;
	phone_number?: string;
}

export interface RefreshTokenReq {
	refresh_token: string;
}

export interface LogoutReq {
	refresh_token: string;
}

export interface ResetPasswordReq {
	email: string;
}

export interface ResetPasswordConfirmReq {
	token: string;
	new_password: string;
}

export interface ChangePasswordReq {
	current_password: string;
	new_password: string;
}

// Authentication Response Types
export interface AuthResponse {
	access_token: string;
	refresh_token: string;
	user?: KickspaceUserInfo;
}

export type LoginRes = AuthResponse;
export type RegisterRes = { success: boolean; message: string };
export type RefreshRes = { access_token: string; refresh_token: string };

export enum AuthApi {
	Login = "/auth/login",
	Register = "/auth/register",
	Refresh = "/auth/refresh", 
	Logout = "/auth/logout",
	ResetPassword = "/auth/reset-password",
	ResetPasswordConfirm = "/auth/reset-password-confirm",
	ChangePassword = "/change-password",
}

// Authentication API calls
const login = (data: LoginReq) => 
	apiClient.post<LoginRes>({ url: AuthApi.Login, data });

const register = (data: RegisterReq) => 
	apiClient.post<RegisterRes>({ url: AuthApi.Register, data });

const refreshToken = (data: RefreshTokenReq) => 
	apiClient.post<RefreshRes>({ url: AuthApi.Refresh, data });

const logout = (data: LogoutReq) => 
	apiClient.post({ url: AuthApi.Logout, data });

const resetPassword = (data: ResetPasswordReq) => 
	apiClient.post({ url: AuthApi.ResetPassword, data });

const resetPasswordConfirm = (data: ResetPasswordConfirmReq) => 
	apiClient.post({ url: AuthApi.ResetPasswordConfirm, data });

const changePassword = (data: ChangePasswordReq) => 
	apiClient.post({ url: AuthApi.ChangePassword, data });

export default {
	login,
	register,
	refreshToken,
	logout,
	resetPassword,
	resetPasswordConfirm,
	changePassword,
};

// Legacy exports for backward compatibility  
export const signin = login;
export const signup = register;
export type SignInReq = LoginReq;
export type SignUpReq = RegisterReq;
export type SignInRes = LoginRes;
