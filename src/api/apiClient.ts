import { GLOBAL_CONFIG } from "@/global-config";
import { t } from "@/locales/i18n";
import userStore from "@/store/userStore";
import axios, { type AxiosRequestConfig, type AxiosError, type AxiosResponse } from "axios";
import { toast } from "sonner";
import type { Result } from "#/api";
import { ResultStatus } from "#/enum";

const axiosInstance = axios.create({
	baseURL: GLOBAL_CONFIG.apiBaseUrl,
	timeout: 50000,
	headers: { "Content-Type": "application/json;charset=utf-8" },
});

axiosInstance.interceptors.request.use(
	(config) => {
		const token = userStore.getState().userToken.accessToken;
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
	(res: AxiosResponse<any>) => {
		if (!res.data) throw new Error(t("sys.api.apiRequestFailed"));
		
		// Handle Kickspace API response format: { success, message, data?, errors? }
		if (typeof res.data.success === 'boolean') {
			const { success, data, message, errors } = res.data;
			if (success) {
				return data || res.data;
			}
			
			// Handle validation errors
			if (errors && typeof errors === 'object') {
				const errorMessages = Object.values(errors).flat().join(', ');
				throw new Error(errorMessages || message || t("sys.api.apiRequestFailed"));
			}
			
			throw new Error(message || t("sys.api.apiRequestFailed"));
		}
		
		// Fallback for legacy format or direct data response
		return res.data;
	},
	(error: AxiosError<any>) => {
		const { response, message } = error || {};
		let errMsg = message || t("sys.api.errorMessage");
		
		if (response?.data) {
			// Handle Kickspace error response format
			if (response.data.message) {
				errMsg = response.data.message;
			}
			
			// Handle validation errors
			if (response.data.errors && typeof response.data.errors === 'object') {
				const errorMessages = Object.values(response.data.errors).flat().join(', ');
				if (errorMessages) errMsg = errorMessages;
			}
		}
		
		toast.error(errMsg, { position: "top-center" });
		
		if (response?.status === 401) {
			userStore.getState().actions.clearUserInfoAndToken();
		}
		
		return Promise.reject(error);
	},
);

class APIClient {
	get<T = unknown>(config: AxiosRequestConfig): Promise<T> {
		return this.request<T>({ ...config, method: "GET" });
	}
	post<T = unknown>(config: AxiosRequestConfig): Promise<T> {
		return this.request<T>({ ...config, method: "POST" });
	}
	put<T = unknown>(config: AxiosRequestConfig): Promise<T> {
		return this.request<T>({ ...config, method: "PUT" });
	}
	delete<T = unknown>(config: AxiosRequestConfig): Promise<T> {
		return this.request<T>({ ...config, method: "DELETE" });
	}
	request<T = unknown>(config: AxiosRequestConfig): Promise<T> {
		return axiosInstance.request<any, T>(config);
	}
}

export default new APIClient();
