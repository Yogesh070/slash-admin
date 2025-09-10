import apiClient from "../apiClient";
import type { 
	Facility, 
	FacilityType, 
	FacilityStatus, 
	Address, 
	Contact, 
	BusinessInfo, 
	FacilitySettings, 
	OperatingHours,
	PaginatedResponse 
} from "#/entity";

// Facility Request Types
export interface CreateFacilityReq {
	name: string;
	facility_type: FacilityType;
	description?: string;
	address: Address;
	contact?: Contact;
	business?: BusinessInfo;
	settings?: FacilitySettings;
	operating_hours?: OperatingHours[];
}

export interface UpdateFacilityReq extends Partial<CreateFacilityReq> {}

export interface ListFacilitiesReq {
	page?: number;
	limit?: number;
	search?: string;
	status?: FacilityStatus;
}

export interface SearchFacilitiesReq {
	lat?: number;
	lng?: number;
	address?: string;
	radius?: number;
	type?: string;
	amenities?: string;
	surface?: string;
	indoor?: boolean;
	min_rating?: number;
	max_price?: number;
	available?: boolean;
	date?: string; // YYYY-MM-DD
	time_from?: string; // HH:MM
	time_to?: string; // HH:MM
	players?: number;
	featured?: boolean;
	verified?: boolean;
	sort?: 'distance' | 'price' | 'rating' | 'popularity' | 'name';
	order?: 'asc' | 'desc';
	page?: number;
	size?: number;
}

export enum FacilityApi {
	Facilities = "/facilities",
	Search = "/facilities/search",
	MyFacilities = "/my-facilities",
	FacilityById = "/facilities",
}

// Facility API calls
const listFacilities = (params?: ListFacilitiesReq) => 
	apiClient.get<PaginatedResponse<Facility>>({ 
		url: FacilityApi.Facilities, 
		params 
	});

const searchFacilities = (params?: SearchFacilitiesReq) => 
	apiClient.get<PaginatedResponse<Facility>>({ 
		url: FacilityApi.Search, 
		params 
	});

const getFacilityById = (id: number, include?: string) => 
	apiClient.get<Facility>({ 
		url: `${FacilityApi.FacilityById}/${id}`,
		params: include ? { include } : undefined
	});

const createFacility = (data: CreateFacilityReq) => 
	apiClient.post<Facility>({ url: FacilityApi.Facilities, data });

const updateFacility = (id: number, data: UpdateFacilityReq) => 
	apiClient.put<Facility>({ url: `${FacilityApi.FacilityById}/${id}`, data });

const deleteFacility = (id: number) => 
	apiClient.delete({ url: `${FacilityApi.FacilityById}/${id}` });

const getMyFacilities = (params?: ListFacilitiesReq) => 
	apiClient.get<PaginatedResponse<Facility>>({ 
		url: FacilityApi.MyFacilities, 
		params 
	});

export default {
	listFacilities,
	searchFacilities,
	getFacilityById,
	createFacility,
	updateFacility,
	deleteFacility,
	getMyFacilities,
};