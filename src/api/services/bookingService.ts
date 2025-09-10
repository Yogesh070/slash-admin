import apiClient from "../apiClient";
import type { 
	Booking, 
	BookingStatus, 
	BookingAddOn,
	PaginatedResponse 
} from "#/entity";

// Booking Request Types
export interface CreateBookingReq {
	facility_id: number;
	court_id: number;
	booking_date: string; // YYYY-MM-DD
	start_time: string; // HH:MM
	end_time: string; // HH:MM
	contact_name: string;
	contact_email: string;
	contact_phone?: string;
	player_count: number;
	player_names?: string[];
	player_emails?: string[];
	player_phones?: string[];
	equipment_needed?: string[];
	special_requests?: string;
	promotion_code?: string;
	auto_confirm?: boolean;
	add_ons?: BookingAddOn[];
}

export interface UpdateBookingReq {
	contact_name?: string;
	contact_email?: string;
	contact_phone?: string;
	start_time?: string; // HH:MM
	end_time?: string; // HH:MM
	player_count?: number;
	player_names?: string[];
	player_emails?: string[];
	player_phones?: string[];
	equipment_needed?: string[];
	special_requests?: string;
}

export interface ListBookingsReq {
	page?: number;
	limit?: number;
	status?: BookingStatus;
	facility_id?: number;
	court_id?: number;
	user_id?: number;
	start_date?: string; // YYYY-MM-DD
	end_date?: string; // YYYY-MM-DD
}

export interface CancelBookingReq {
	reason: string;
	request_refund?: boolean;
	refund_method?: 'ORIGINAL_PAYMENT' | 'CREDIT' | 'CASH';
}

export interface CheckInBookingReq {
	checked_in_by: number; // User ID
	notes?: string;
}

export interface CompleteBookingReq {
	actual_end_time?: string; // HH:MM
	notes?: string;
	overrun_minutes?: number;
	overrun_charge?: number;
}

export interface CheckBookingAvailabilityReq {
	court_id: number;
	date: string; // YYYY-MM-DD
	duration: number; // minutes, min 30
	start_time?: string; // HH:MM
	end_time?: string; // HH:MM
}

export interface BookingAvailabilityRes {
	is_available: boolean;
	available_slots?: {
		start_time: string;
		end_time: string;
		price: number;
	}[];
	conflicts?: {
		start_time: string;
		end_time: string;
		booking_id: number;
	}[];
}

export enum BookingApi {
	Bookings = "/bookings",
	BookingByUuid = "/bookings/uuid",
	Cancel = "/bookings",
	CheckIn = "/bookings", 
	Complete = "/bookings",
	Availability = "/bookings/availability",
}

// Booking API calls
const createBooking = (data: CreateBookingReq) => 
	apiClient.post<Booking>({ url: BookingApi.Bookings, data });

const listBookings = (params?: ListBookingsReq) => 
	apiClient.get<PaginatedResponse<Booking>>({ 
		url: BookingApi.Bookings, 
		params 
	});

const getBookingById = (id: number) => 
	apiClient.get<Booking>({ url: `${BookingApi.Bookings}/${id}` });

const getBookingByUuid = (uuid: string) => 
	apiClient.get<Booking>({ url: `${BookingApi.BookingByUuid}/${uuid}` });

const updateBooking = (id: number, data: UpdateBookingReq) => 
	apiClient.put<Booking>({ url: `${BookingApi.Bookings}/${id}`, data });

const cancelBooking = (id: number, data: CancelBookingReq) => 
	apiClient.post({ url: `${BookingApi.Cancel}/${id}/cancel`, data });

const checkInBooking = (id: number, data: CheckInBookingReq) => 
	apiClient.post({ url: `${BookingApi.CheckIn}/${id}/checkin`, data });

const completeBooking = (id: number, data: CompleteBookingReq) => 
	apiClient.post({ url: `${BookingApi.Complete}/${id}/complete`, data });

const checkAvailability = (data: CheckBookingAvailabilityReq) => 
	apiClient.post<BookingAvailabilityRes>({ 
		url: BookingApi.Availability, 
		data 
	});

export default {
	createBooking,
	listBookings,
	getBookingById,
	getBookingByUuid,
	updateBooking,
	cancelBooking,
	checkInBooking,
	completeBooking,
	checkAvailability,
};