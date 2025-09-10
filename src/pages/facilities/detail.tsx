import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import facilityService from "@/api/services/facilityService";
import courtService from "@/api/services/courtService";
import type { Facility, Court } from "#/entity";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Icon } from "@/components/icon";
import { 
	ArrowLeft, 
	Edit, 
	MapPin, 
	Star, 
	Clock, 
	Phone, 
	Mail, 
	Globe,
	Calendar,
	Plus
} from "lucide-react";

export default function FacilityDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { t } = useTranslation();
	
	const facilityId = parseInt(id || '0', 10);

	const { data: facility, isLoading: facilityLoading, error } = useQuery({
		queryKey: ['facility', facilityId],
		queryFn: () => facilityService.getFacilityById(facilityId, 'owner,courts,amenities,pricing,images,reviews'),
		enabled: !!facilityId,
	});

	const { data: courts, isLoading: courtsLoading } = useQuery({
		queryKey: ['facility-courts', facilityId],
		queryFn: () => courtService.getFacilityCourts(facilityId),
		enabled: !!facilityId,
	});

	const getStatusColor = (status: string) => {
		switch (status) {
			case 'ACTIVE': return 'bg-green-100 text-green-800';
			case 'INACTIVE': return 'bg-gray-100 text-gray-800';
			case 'SUSPENDED': return 'bg-red-100 text-red-800';
			case 'PENDING_VERIFICATION': return 'bg-yellow-100 text-yellow-800';
			default: return 'bg-gray-100 text-gray-800';
		}
	};

	const formatFacilityType = (type: string) => {
		return type.split('_').map(word => 
			word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
		).join(' ');
	};

	const getDayName = (dayOfWeek: number) => {
		const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
		return days[dayOfWeek] || 'Unknown';
	};

	if (error || (!facilityLoading && !facility)) {
		return (
			<div className="p-6">
				<div className="flex items-center justify-center h-64">
					<div className="text-center">
						<h2 className="text-lg font-semibold text-red-600">Facility not found</h2>
						<p className="text-gray-600">The facility you're looking for doesn't exist</p>
						<Button className="mt-4" onClick={() => navigate('/facilities')}>
							<ArrowLeft className="w-4 h-4 mr-2" />
							Back to Facilities
						</Button>
					</div>
				</div>
			</div>
		);
	}

	if (facilityLoading) {
		return (
			<div className="p-6 space-y-6">
				<div className="animate-pulse">
					<div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
					<div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
					<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
						<div className="lg:col-span-2 space-y-4">
							<div className="h-64 bg-gray-200 rounded"></div>
							<div className="h-32 bg-gray-200 rounded"></div>
						</div>
						<div className="space-y-4">
							<div className="h-48 bg-gray-200 rounded"></div>
							<div className="h-32 bg-gray-200 rounded"></div>
						</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="p-6 space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div className="flex items-center space-x-4">
					<Button variant="outline" onClick={() => navigate('/facilities')}>
						<ArrowLeft className="w-4 h-4" />
					</Button>
					<div>
						<div className="flex items-center space-x-2">
							<h1 className="text-3xl font-bold">{facility?.name}</h1>
							<Badge className={getStatusColor(facility?.status || 'INACTIVE')}>
								{facility?.status.toLowerCase()}
							</Badge>
						</div>
						<p className="text-gray-600">
							{facility && formatFacilityType(facility.facility_type)}
						</p>
					</div>
				</div>
				<div className="flex space-x-2">
					<Button variant="outline" onClick={() => navigate(`/facilities/${facilityId}/edit`)}>
						<Edit className="w-4 h-4 mr-2" />
						Edit
					</Button>
					<Button onClick={() => navigate(`/facilities/${facilityId}/courts/create`)}>
						<Plus className="w-4 h-4 mr-2" />
						Add Court
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Main Content */}
				<div className="lg:col-span-2">
					<Tabs defaultValue="overview" className="space-y-4">
						<TabsList>
							<TabsTrigger value="overview">Overview</TabsTrigger>
							<TabsTrigger value="courts">Courts ({courts?.length || 0})</TabsTrigger>
							<TabsTrigger value="hours">Operating Hours</TabsTrigger>
							<TabsTrigger value="pricing">Pricing</TabsTrigger>
						</TabsList>

						<TabsContent value="overview" className="space-y-4">
							{/* Description */}
							{facility?.description && (
								<Card>
									<CardHeader>
										<CardTitle>Description</CardTitle>
									</CardHeader>
									<CardContent>
										<p className="text-gray-700">{facility.description}</p>
									</CardContent>
								</Card>
							)}

							{/* Address */}
							{facility?.address && (
								<Card>
									<CardHeader>
										<CardTitle className="flex items-center">
											<MapPin className="w-5 h-5 mr-2" />
											Address
										</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="space-y-1">
											<p>{facility.address.line1}</p>
											{facility.address.line2 && <p>{facility.address.line2}</p>}
											<p>
												{facility.address.city}, {facility.address.state_province} {facility.address.postal_code}
											</p>
											<p className="font-medium">{facility.address.country_code}</p>
										</div>
									</CardContent>
								</Card>
							)}

							{/* Amenities */}
							{facility?.amenities && facility.amenities.length > 0 && (
								<Card>
									<CardHeader>
										<CardTitle>Amenities</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="flex flex-wrap gap-2">
											{facility.amenities.map((amenity, index) => (
												<Badge key={index} variant="secondary">
													{amenity}
												</Badge>
											))}
										</div>
									</CardContent>
								</Card>
							)}
						</TabsContent>

						<TabsContent value="courts" className="space-y-4">
							{courtsLoading ? (
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{Array.from({ length: 4 }).map((_, index) => (
										<Card key={index} className="animate-pulse">
											<CardHeader>
												<div className="h-5 bg-gray-200 rounded w-3/4"></div>
											</CardHeader>
											<CardContent>
												<div className="space-y-2">
													<div className="h-4 bg-gray-200 rounded"></div>
													<div className="h-4 bg-gray-200 rounded w-2/3"></div>
												</div>
											</CardContent>
										</Card>
									))}
								</div>
							) : courts && courts.length > 0 ? (
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{courts.map((court: Court) => (
										<Card key={court.id} className="hover:shadow-md transition-shadow">
											<CardHeader>
												<div className="flex items-center justify-between">
													<CardTitle className="text-lg">{court.name}</CardTitle>
													<Badge variant={court.is_active ? "default" : "secondary"}>
														{court.is_active ? "Active" : "Inactive"}
													</Badge>
												</div>
											</CardHeader>
											<CardContent>
												<div className="space-y-2 text-sm">
													<p><span className="font-medium">Surface:</span> {court.surface_type.replace('_', ' ').toLowerCase()}</p>
													<p>
														<span className="font-medium">Capacity:</span> 
														{court.capacity.min_players}-{court.capacity.max_players} players
													</p>
													{court.features?.is_indoor !== undefined && (
														<p>
															<span className="font-medium">Type:</span> 
															{court.features.is_indoor ? 'Indoor' : 'Outdoor'}
														</p>
													)}
													{court.code && (
														<p><span className="font-medium">Code:</span> {court.code}</p>
													)}
												</div>
											</CardContent>
										</Card>
									))}
								</div>
							) : (
								<Card>
									<CardContent className="flex flex-col items-center justify-center py-12">
										<Icon icon="lucide:square-dashed-bottom-code" size={48} className="text-gray-400 mb-4" />
										<h3 className="text-lg font-semibold text-gray-600">No courts available</h3>
										<p className="text-gray-500 mb-4">Add courts to start accepting bookings</p>
										<Button onClick={() => navigate(`/facilities/${facilityId}/courts/create`)}>
											<Plus className="w-4 h-4 mr-2" />
											Add First Court
										</Button>
									</CardContent>
								</Card>
							)}
						</TabsContent>

						<TabsContent value="hours" className="space-y-4">
							{facility?.operating_hours && facility.operating_hours.length > 0 ? (
								<Card>
									<CardHeader>
										<CardTitle className="flex items-center">
											<Clock className="w-5 h-5 mr-2" />
											Operating Hours
										</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="space-y-3">
											{facility.operating_hours.map((hours, index) => (
												<div key={index} className="flex items-center justify-between py-2 border-b last:border-b-0">
													<span className="font-medium">{getDayName(hours.day_of_week)}</span>
													<div className="text-right">
														{hours.is_closed ? (
															<span className="text-gray-500">Closed</span>
														) : (
															<div>
																<span>{hours.opens_at} - {hours.closes_at}</span>
																{hours.break_start && hours.break_end && (
																	<div className="text-sm text-gray-500">
																		Break: {hours.break_start} - {hours.break_end}
																	</div>
																)}
															</div>
														)}
													</div>
												</div>
											))}
										</div>
									</CardContent>
								</Card>
							) : (
								<Card>
									<CardContent className="flex flex-col items-center justify-center py-12">
										<Clock className="w-12 h-12 text-gray-400 mb-4" />
										<h3 className="text-lg font-semibold text-gray-600">No operating hours set</h3>
										<p className="text-gray-500">Configure operating hours to help customers know when you're open</p>
									</CardContent>
								</Card>
							)}
						</TabsContent>

						<TabsContent value="pricing" className="space-y-4">
							<Card>
								<CardContent className="flex flex-col items-center justify-center py-12">
									<Icon icon="lucide:dollar-sign" size={48} className="text-gray-400 mb-4" />
									<h3 className="text-lg font-semibold text-gray-600">Pricing rules</h3>
									<p className="text-gray-500">Manage pricing for different times and customer types</p>
								</CardContent>
							</Card>
						</TabsContent>
					</Tabs>
				</div>

				{/* Sidebar */}
				<div className="space-y-4">
					{/* Stats Card */}
					<Card>
						<CardHeader>
							<CardTitle>Statistics</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							{facility?.rating && (
								<div className="flex items-center justify-between">
									<span className="text-sm font-medium">Rating</span>
									<div className="flex items-center">
										<Star className="w-4 h-4 fill-yellow-400 text-yellow-400 mr-1" />
										<span>{facility.rating.toFixed(1)}</span>
									</div>
								</div>
							)}
							{facility?.total_reviews && (
								<div className="flex items-center justify-between">
									<span className="text-sm font-medium">Reviews</span>
									<span>{facility.total_reviews}</span>
								</div>
							)}
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium">Courts</span>
								<span>{courts?.length || 0}</span>
							</div>
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium">Created</span>
								<span className="text-sm">{facility && new Date(facility.created_at).toLocaleDateString()}</span>
							</div>
						</CardContent>
					</Card>

					{/* Contact Info */}
					{facility?.contact && (
						<Card>
							<CardHeader>
								<CardTitle>Contact Information</CardTitle>
							</CardHeader>
							<CardContent className="space-y-3">
								{facility.contact.email && (
									<div className="flex items-center text-sm">
										<Mail className="w-4 h-4 mr-2 text-gray-400" />
										<a href={`mailto:${facility.contact.email}`} className="text-blue-600 hover:underline">
											{facility.contact.email}
										</a>
									</div>
								)}
								{facility.contact.phone && (
									<div className="flex items-center text-sm">
										<Phone className="w-4 h-4 mr-2 text-gray-400" />
										<a href={`tel:${facility.contact.phone}`} className="text-blue-600 hover:underline">
											{facility.contact.phone}
										</a>
									</div>
								)}
								{facility.contact.website && (
									<div className="flex items-center text-sm">
										<Globe className="w-4 h-4 mr-2 text-gray-400" />
										<a 
											href={facility.contact.website} 
											target="_blank" 
											rel="noopener noreferrer" 
											className="text-blue-600 hover:underline"
										>
											Website
										</a>
									</div>
								)}
							</CardContent>
						</Card>
					)}

					{/* Business Info */}
					{facility?.business && (
						<Card>
							<CardHeader>
								<CardTitle>Business Information</CardTitle>
							</CardHeader>
							<CardContent className="space-y-2 text-sm">
								{facility.business.name && (
									<div>
										<span className="font-medium">Business Name:</span>
										<p className="text-gray-600">{facility.business.name}</p>
									</div>
								)}
								{facility.business.registration_number && (
									<div>
										<span className="font-medium">Registration:</span>
										<p className="text-gray-600">{facility.business.registration_number}</p>
									</div>
								)}
								{facility.business.tax_id && (
									<div>
										<span className="font-medium">Tax ID:</span>
										<p className="text-gray-600">{facility.business.tax_id}</p>
									</div>
								)}
							</CardContent>
						</Card>
					)}
				</div>
			</div>
		</div>
	);
}