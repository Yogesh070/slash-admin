import apiClient from "../apiClient";
import type { KickspaceUserInfo } from "#/entity";

// Profile Request Types
export interface UpdateProfileReq {
	first_name: string;
	last_name: string;
	phone_number?: string;
	profile_picture_url?: string;
}

export interface Enable2FAReq {
	current_password: string;
}

export interface Verify2FAReq {
	code: string;
}

export interface Disable2FAReq {
	current_password: string;
	totp_code: string;
}

export interface Enable2FARes {
	qr_code: string;
	backup_codes: string[];
	secret: string;
}

export enum ProfileApi {
	Profile = "/profile",
	ChangePassword = "/change-password",
	Enable2FA = "/2fa/enable",
	Verify2FA = "/2fa/verify",
	Disable2FA = "/2fa/disable",
}

// Profile API calls
const getProfile = () => 
	apiClient.get<KickspaceUserInfo>({ url: ProfileApi.Profile });

const updateProfile = (data: UpdateProfileReq) => 
	apiClient.put<KickspaceUserInfo>({ url: ProfileApi.Profile, data });

const enable2FA = (data: Enable2FAReq) => 
	apiClient.post<Enable2FARes>({ url: ProfileApi.Enable2FA, data });

const verify2FA = (data: Verify2FAReq) => 
	apiClient.post({ url: ProfileApi.Verify2FA, data });

const disable2FA = (data: Disable2FAReq) => 
	apiClient.post({ url: ProfileApi.Disable2FA, data });

export default {
	getProfile,
	updateProfile,
	enable2FA,
	verify2FA,
	disable2FA,
};