import type { NavItemDataProps } from "@/components/nav/types";
import type { BasicStatus, PermissionType } from "./enum";

export interface UserToken {
	accessToken?: string;
	refreshToken?: string;
}

export interface UserInfo {
	id: string;
	email: string;
	username: string;
	password?: string;
	avatar?: string;
	roles?: Role[];
	status?: BasicStatus;
	permissions?: Permission[];
	menu?: MenuTree[];
}

export interface Permission_Old {
	id: string;
	parentId: string;
	name: string;
	label: string;
	type: PermissionType;
	route: string;
	status?: BasicStatus;
	order?: number;
	icon?: string;
	component?: string;
	hide?: boolean;
	hideTab?: boolean;
	frameSrc?: URL;
	newFeature?: boolean;
	children?: Permission_Old[];
}

export interface Role_Old {
	id: string;
	name: string;
	code: string;
	status: BasicStatus;
	order?: number;
	desc?: string;
	permission?: Permission_Old[];
}

export interface CommonOptions {
	status?: BasicStatus;
	desc?: string;
	createdAt?: string;
	updatedAt?: string;
}
export interface User extends CommonOptions {
	id: string; // uuid
	username: string;
	password: string;
	email: string;
	phone?: string;
	avatar?: string;
}

export interface Role extends CommonOptions {
	id: string; // uuid
	name: string;
	code: string;
}

export interface Permission extends CommonOptions {
	id: string; // uuid
	name: string;
	code: string; // resource:action  example: "user-management:read"
}

export interface Menu extends CommonOptions, MenuMetaInfo {
	id: string; // uuid
	parentId: string;
	name: string;
	code: string;
	order?: number;
	type: PermissionType;
}

export type MenuMetaInfo = Partial<Pick<NavItemDataProps, "path" | "icon" | "caption" | "info" | "disabled" | "auth" | "hidden">> & {
	externalLink?: URL;
	component?: string;
};

export type MenuTree = Menu & {
	children?: MenuTree[];
};

// Kickspace Entity Types

export interface Address {
	line1: string;
	line2?: string;
	city: string;
	state_province: string;
	postal_code: string;
	country_code: string;
}

export interface Contact {
	email?: string;
	phone?: string;
	phone_country?: string;
	website?: string;
}

export interface BusinessInfo {
	name?: string;
	registration_number?: string;
	tax_id?: string;
}

export interface FacilitySettings {
	booking_advance_days?: number;
	booking_buffer_time?: number;
	cancellation_hours?: number;
	currency?: string;
	max_booking_duration?: number;
	min_booking_duration?: number;
	timezone?: string;
}

export interface OperatingHours {
	day_of_week: number; // 0-6 (Sunday=0)
	opens_at: string; // HH:MM format
	closes_at: string; // HH:MM format
	is_closed?: boolean;
	break_start?: string; // HH:MM format
	break_end?: string; // HH:MM format
	season_name?: string;
}

export type FacilityType = 
	| 'FOOTBALL_FIELD' 
	| 'TENNIS_COURT' 
	| 'BASKETBALL_COURT' 
	| 'SWIMMING_POOL' 
	| 'GYM' 
	| 'BADMINTON_COURT' 
	| 'SQUASH_COURT' 
	| 'CRICKET_GROUND' 
	| 'HOCKEY_FIELD' 
	| 'MULTI_PURPOSE';

export type FacilityStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';

export interface Facility {
	id: number;
	name: string;
	facility_type: FacilityType;
	description?: string;
	status: FacilityStatus;
	address: Address;
	contact?: Contact;
	business?: BusinessInfo;
	settings?: FacilitySettings;
	operating_hours?: OperatingHours[];
	owner_id: number;
	created_at: string;
	updated_at: string;
	rating?: number;
	total_reviews?: number;
	images?: FacilityImage[];
	courts?: Court[];
	amenities?: string[];
	pricing_rules?: PricingRule[];
}

export type SurfaceType = 
	| 'GRASS' 
	| 'ARTIFICIAL_GRASS' 
	| 'CLAY' 
	| 'HARD' 
	| 'CARPET' 
	| 'WOOD' 
	| 'CONCRETE' 
	| 'RUBBER' 
	| 'SAND' 
	| 'OTHER';

export interface CourtCapacity {
	min_players: number;
	max_players: number;
	recommended_players?: number;
	spectator_capacity?: number;
}

export interface CourtDimensions {
	length?: number;
	width?: number;
	height?: number;
}

export interface CourtFeatures {
	is_indoor?: boolean;
	has_lights?: boolean;
	has_heating?: boolean;
	has_cooling?: boolean;
}

export interface CourtSettings {
	color_code?: string;
	display_order?: number;
	maintenance_day?: number; // 0-6
}

export interface Court {
	id: number;
	facility_id: number;
	name: string;
	surface_type: SurfaceType;
	capacity: CourtCapacity;
	code?: string;
	court_type?: string;
	description?: string;
	dimensions?: CourtDimensions;
	features?: CourtFeatures;
	settings?: CourtSettings;
	is_active: boolean;
	created_at: string;
	updated_at: string;
	images?: CourtImage[];
	availability?: TimeSlot[];
}

export interface TimeSlot {
	start_time: string; // HH:MM
	end_time: string; // HH:MM
	is_available: boolean;
	price?: number;
}

export type BookingStatus = 
	| 'PENDING' 
	| 'CONFIRMED' 
	| 'CHECKED_IN' 
	| 'COMPLETED' 
	| 'CANCELLED' 
	| 'NO_SHOW';

export interface BookingAddOn {
	name: string;
	category: string;
	description?: string;
	quantity: number;
	unit_price: number;
}

export interface Booking {
	id: number;
	uuid: string;
	facility_id: number;
	court_id: number;
	user_id?: number;
	booking_date: string; // YYYY-MM-DD
	start_time: string; // HH:MM
	end_time: string; // HH:MM
	status: BookingStatus;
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
	total_amount: number;
	currency_code: string;
	add_ons?: BookingAddOn[];
	created_at: string;
	updated_at: string;
	facility?: Facility;
	court?: Court;
}

export type PriceRuleType = 
	| 'STANDARD' 
	| 'PEAK' 
	| 'OFF_PEAK' 
	| 'MEMBER' 
	| 'STUDENT' 
	| 'SENIOR' 
	| 'GROUP' 
	| 'TOURNAMENT' 
	| 'LONG_TERM';

export type PriceUnit = 
	| 'PER_HOUR' 
	| 'PER_30MIN' 
	| 'PER_PERSON_HOUR' 
	| 'FLAT';

export interface PricingRule {
	id: number;
	facility_id: number;
	name: string;
	rule_type: PriceRuleType;
	base_price: number;
	currency_code: string;
	price_unit: PriceUnit;
	effective_from: string;
	effective_until?: string;
	description?: string;
	court_id?: number;
	start_time?: string; // HH:MM
	end_time?: string; // HH:MM
	applies_days_of_week?: number[]; // 0-6
	applies_months?: number[]; // 1-12
	priority?: number;
	is_active: boolean;
	min_players?: number;
	max_players?: number;
	per_person_surcharge?: number;
	requires_membership?: boolean;
	member_discount_percent?: number;
	min_booking_hours?: number;
	max_booking_hours?: number;
	advance_booking_days?: number;
	created_at: string;
	updated_at: string;
}

export interface PriceQuote {
	base_price: number;
	total_price: number;
	currency_code: string;
	discounts?: {
		type: string;
		amount: number;
		description: string;
	}[];
	breakdown: {
		duration_hours: number;
		rate_per_hour: number;
		subtotal: number;
		taxes?: number;
		fees?: number;
	};
}

export type ImageType = 
	| 'MAIN' 
	| 'EXTERIOR' 
	| 'INTERIOR' 
	| 'AMENITY' 
	| 'CERTIFICATE' 
	| 'ACTION' 
	| 'COURT';

export interface FacilityImage {
	id: number;
	facility_id: number;
	image_type: ImageType;
	image_url: string;
	caption?: string;
	is_primary: boolean;
	display_order?: number;
	created_at: string;
}

export interface CourtImage {
	id: number;
	court_id: number;
	image_type: ImageType;
	image_url: string;
	caption?: string;
	is_primary: boolean;
	display_order?: number;
	created_at: string;
}

// Update UserInfo interface to match Kickspace user structure
export interface KickspaceUserInfo {
	id: number;
	email: string;
	first_name: string;
	last_name: string;
	phone_number?: string;
	profile_picture_url?: string;
	is_email_verified: boolean;
	is_2fa_enabled: boolean;
	created_at: string;
	updated_at: string;
}
