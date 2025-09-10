import apiClient from "../apiClient";
import type { 
	Court, 
	SurfaceType, 
	CourtCapacity, 
	CourtDimensions, 
	CourtFeatures, 
	CourtSettings,
	TimeSlot 
} from "#/entity";

// Court Request Types
export interface CreateCourtReq {
	name: string;
	surface_type: SurfaceType;
	capacity: CourtCapacity;
	code?: string;
	court_type?: string;
	description?: string;
	dimensions?: CourtDimensions;
	features?: CourtFeatures;
	settings?: CourtSettings;
}

export interface CreateMultipleCourtsReq {
	courts: CreateCourtReq[]; // 1-20 courts
}

export interface UpdateCourtReq extends Partial<CreateCourtReq> {}

export interface GetFacilityCourtsReq {
	active?: boolean;
}

export interface CheckAvailabilityReq {
	date: string; // YYYY-MM-DD
	time_from: string; // HH:MM
	time_to: string; // HH:MM
}

export interface GetAvailableSlotsReq {
	date: string; // YYYY-MM-DD
	duration?: number; // Duration in minutes, default: 60
}

export interface AvailabilityRes {
	is_available: boolean;
	conflicts?: {
		start_time: string;
		end_time: string;
		booking_id: number;
	}[];
}

export enum CourtApi {
	FacilityCourts = "/facilities",
	Courts = "/courts",
	Availability = "/courts",
	AvailableSlots = "/courts",
	BulkCreate = "/facilities",
}

// Court API calls
const getFacilityCourts = (facilityId: number, params?: GetFacilityCourtsReq) => 
	apiClient.get<Court[]>({ 
		url: `${CourtApi.FacilityCourts}/${facilityId}/courts`,
		params 
	});

const createCourt = (facilityId: number, data: CreateCourtReq) => 
	apiClient.post<Court>({ 
		url: `${CourtApi.FacilityCourts}/${facilityId}/courts`, 
		data 
	});

const createMultipleCourts = (facilityId: number, data: CreateMultipleCourtsReq) => 
	apiClient.post<Court[]>({ 
		url: `${CourtApi.BulkCreate}/${facilityId}/courts/bulk`, 
		data 
	});

const getCourtById = (id: number) => 
	apiClient.get<Court>({ url: `${CourtApi.Courts}/${id}` });

const updateCourt = (id: number, data: UpdateCourtReq) => 
	apiClient.put<Court>({ url: `${CourtApi.Courts}/${id}`, data });

const deleteCourt = (id: number) => 
	apiClient.delete({ url: `${CourtApi.Courts}/${id}` });

const checkAvailability = (id: number, data: CheckAvailabilityReq) => 
	apiClient.post<AvailabilityRes>({ 
		url: `${CourtApi.Availability}/${id}/availability`, 
		data 
	});

const getAvailableSlots = (id: number, params: GetAvailableSlotsReq) => 
	apiClient.get<TimeSlot[]>({ 
		url: `${CourtApi.AvailableSlots}/${id}/available-slots`,
		params 
	});

export default {
	getFacilityCourts,
	createCourt,
	createMultipleCourts,
	getCourtById,
	updateCourt,
	deleteCourt,
	checkAvailability,
	getAvailableSlots,
};