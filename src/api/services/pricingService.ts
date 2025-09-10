import apiClient from "../apiClient";
import type { 
	PricingRule, 
	PriceRuleType, 
	PriceUnit, 
	PriceQuote,
	PaginatedResponse 
} from "#/entity";

// Pricing Request Types
export interface CalculatePriceReq {
	facility_id: number;
	start_time: string; // ISO 8601
	end_time: string; // ISO 8601
	court_id?: number;
	players?: number; // 1-50
	user_id?: number; // For member discounts
	promo_code?: string;
}

export interface GetPriceQuoteReq {
	facility_id: number;
	start_time: string; // ISO 8601
	end_time: string; // ISO 8601
	court_id?: number;
	players?: number;
}

export interface CreatePricingRuleReq {
	name: string;
	rule_type: PriceRuleType;
	base_price: number;
	currency_code: string;
	price_unit: PriceUnit;
	effective_from: string; // ISO date
	effective_until?: string; // ISO date
	description?: string;
	court_id?: number; // NULL = applies to all courts
	start_time?: string; // HH:MM
	end_time?: string; // HH:MM
	applies_days_of_week?: number[]; // 0-6
	applies_months?: number[]; // 1-12
	priority?: number; // 0-100
	is_active?: boolean;
	min_players?: number; // 1-50
	max_players?: number; // 1-50
	per_person_surcharge?: number;
	requires_membership?: boolean;
	member_discount_percent?: number; // 0-100
	min_booking_hours?: number; // 0.25-24
	max_booking_hours?: number; // 0.5-24
	advance_booking_days?: number; // 0-365
}

export interface UpdatePricingRuleReq extends Partial<CreatePricingRuleReq> {}

export interface ListPricingRulesReq {
	page?: number;
	limit?: number;
	rule_type?: PriceRuleType;
	status?: 'active' | 'inactive';
}

export interface PriceCalculationRes {
	total_price: number;
	currency_code: string;
	breakdown: {
		base_price: number;
		duration_hours: number;
		subtotal: number;
		discounts: {
			type: string;
			amount: number;
			description: string;
		}[];
		taxes?: number;
		fees?: number;
	};
	applied_rules: {
		rule_id: number;
		rule_name: string;
		rule_type: PriceRuleType;
		discount_amount?: number;
	}[];
}

export enum PricingApi {
	Calculate = "/pricing/calculate",
	Quote = "/pricing/quote",
	FacilityRules = "/facilities",
	PricingRules = "/pricing-rules",
}

// Pricing API calls
const calculatePrice = (data: CalculatePriceReq) => 
	apiClient.post<PriceCalculationRes>({ url: PricingApi.Calculate, data });

const getPriceQuote = (params: GetPriceQuoteReq) => 
	apiClient.get<PriceQuote>({ url: PricingApi.Quote, params });

const createPricingRule = (facilityId: number, data: CreatePricingRuleReq) => 
	apiClient.post<PricingRule>({ 
		url: `${PricingApi.FacilityRules}/${facilityId}/pricing-rules`, 
		data 
	});

const getFacilityPricingRules = (facilityId: number, params?: ListPricingRulesReq) => 
	apiClient.get<PaginatedResponse<PricingRule>>({ 
		url: `${PricingApi.FacilityRules}/${facilityId}/pricing-rules`,
		params 
	});

const updatePricingRule = (id: number, data: UpdatePricingRuleReq) => 
	apiClient.put<PricingRule>({ url: `${PricingApi.PricingRules}/${id}`, data });

const deletePricingRule = (id: number) => 
	apiClient.delete({ url: `${PricingApi.PricingRules}/${id}` });

export default {
	calculatePrice,
	getPriceQuote,
	createPricingRule,
	getFacilityPricingRules,
	updatePricingRule,
	deletePricingRule,
};