import type { ResultStatus } from "./enum";

export interface Result<T = unknown> {
	status: ResultStatus;
	message: string;
	data: T;
}

// Kickspace API Response Format
export interface KickspaceResponse<T = unknown> {
	success: boolean;
	message: string;
	data?: T;
	errors?: {
		[field: string]: string[];
	};
}

// Pagination wrapper for list endpoints
export interface PaginatedResponse<T = unknown> {
	items: T[];
	page: number;
	limit: number;
	total: number;
	totalPages: number;
}
