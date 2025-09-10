import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import facilityService from "@/api/services/facilityService";
import type { Facility, FacilityStatus } from "#/entity";
import { Button } from "@/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Badge } from "@/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Icon } from "@/components/icon";
import { Plus, Search, MapPin, Star, Clock } from "lucide-react";

const ITEMS_PER_PAGE = 12;

export default function FacilitiesPage() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<FacilityStatus | "ALL">("ALL");
	const [currentPage, setCurrentPage] = useState(1);

	const { data, isLoading, error } = useQuery({
		queryKey: ['facilities', { 
			page: currentPage, 
			limit: ITEMS_PER_PAGE, 
			search: searchTerm,
			status: statusFilter === "ALL" ? undefined : statusFilter
		}],
		queryFn: () => facilityService.listFacilities({
			page: currentPage,
			limit: ITEMS_PER_PAGE,
			search: searchTerm || undefined,
			status: statusFilter === "ALL" ? undefined : statusFilter
		}),
	});

	const facilities = data?.items || [];
	const totalPages = data ? Math.ceil(data.total / ITEMS_PER_PAGE) : 0;

	const getStatusColor = (status: FacilityStatus) => {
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

	if (error) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<h2 className="text-lg font-semibold text-red-600">Error loading facilities</h2>
					<p className="text-gray-600">Please try again later</p>
				</div>
			</div>
		);
	}

	return (
		<div className="p-6 space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Facilities</h1>
					<p className="text-gray-600">Manage sports facilities and venues</p>
				</div>
				<Button onClick={() => navigate('/facilities/create')}>
					<Plus className="w-4 h-4 mr-2" />
					Add Facility
				</Button>
			</div>

			{/* Filters */}
			<div className="flex flex-col sm:flex-row gap-4">
				<div className="relative flex-1">
					<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
					<Input
						placeholder="Search facilities..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className="pl-10"
					/>
				</div>
				<Select 
					value={statusFilter} 
					onValueChange={(value) => setStatusFilter(value as FacilityStatus | "ALL")}
				>
					<SelectTrigger className="w-48">
						<SelectValue placeholder="Filter by status" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="ALL">All Statuses</SelectItem>
						<SelectItem value="ACTIVE">Active</SelectItem>
						<SelectItem value="INACTIVE">Inactive</SelectItem>
						<SelectItem value="SUSPENDED">Suspended</SelectItem>
						<SelectItem value="PENDING_VERIFICATION">Pending Verification</SelectItem>
					</SelectContent>
				</Select>
			</div>

			{/* Loading State */}
			{isLoading && (
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{Array.from({ length: 6 }).map((_, index) => (
						<Card key={index} className="animate-pulse">
							<CardHeader>
								<div className="h-6 bg-gray-200 rounded w-3/4"></div>
								<div className="h-4 bg-gray-200 rounded w-1/2"></div>
							</CardHeader>
							<CardContent>
								<div className="space-y-2">
									<div className="h-4 bg-gray-200 rounded"></div>
									<div className="h-4 bg-gray-200 rounded w-3/4"></div>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}

			{/* Facilities Grid */}
			{!isLoading && (
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{facilities.map((facility: Facility) => (
						<Card 
							key={facility.id} 
							className="hover:shadow-lg transition-shadow cursor-pointer"
							onClick={() => navigate(`/facilities/${facility.id}`)}
						>
							<CardHeader>
								<div className="flex items-start justify-between">
									<div className="flex-1 min-w-0">
										<CardTitle className="truncate">{facility.name}</CardTitle>
										<p className="text-sm text-gray-600 mt-1">
											{formatFacilityType(facility.facility_type)}
										</p>
									</div>
									<Badge className={getStatusColor(facility.status)}>
										{facility.status.toLowerCase()}
									</Badge>
								</div>
							</CardHeader>
							<CardContent>
								<div className="space-y-3">
									{facility.address && (
										<div className="flex items-center text-sm text-gray-600">
											<MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
											<span className="truncate">
												{facility.address.city}, {facility.address.state_province}
											</span>
										</div>
									)}
									
									{facility.rating && (
										<div className="flex items-center text-sm">
											<Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
											<span>{facility.rating.toFixed(1)}</span>
											{facility.total_reviews && (
												<span className="text-gray-500 ml-1">
													({facility.total_reviews} reviews)
												</span>
											)}
										</div>
									)}

									{facility.description && (
										<p className="text-sm text-gray-600 line-clamp-2">
											{facility.description}
										</p>
									)}

									{facility.courts && facility.courts.length > 0 && (
										<div className="flex items-center text-sm text-gray-600">
											<Clock className="w-4 h-4 mr-2" />
											<span>{facility.courts.length} courts available</span>
										</div>
									)}
								</div>
							</CardContent>
							<CardFooter>
								<div className="flex items-center justify-between w-full">
									<span className="text-xs text-gray-500">
										Created {new Date(facility.created_at).toLocaleDateString()}
									</span>
									<Button variant="outline" size="sm">
										View Details
									</Button>
								</div>
							</CardFooter>
						</Card>
					))}
				</div>
			)}

			{/* Empty State */}
			{!isLoading && facilities.length === 0 && (
				<div className="flex flex-col items-center justify-center h-64">
					<Icon icon="lucide:building-2" size={48} className="text-gray-400 mb-4" />
					<h2 className="text-lg font-semibold text-gray-600">No facilities found</h2>
					<p className="text-gray-500 mb-4">
						{searchTerm || statusFilter !== "ALL" 
							? "Try adjusting your search or filters" 
							: "Get started by adding your first facility"
						}
					</p>
					{!searchTerm && statusFilter === "ALL" && (
						<Button onClick={() => navigate('/facilities/create')}>
							<Plus className="w-4 h-4 mr-2" />
							Add Facility
						</Button>
					)}
				</div>
			)}

			{/* Pagination */}
			{!isLoading && totalPages > 1 && (
				<div className="flex items-center justify-center space-x-2">
					<Button
						variant="outline"
						disabled={currentPage === 1}
						onClick={() => setCurrentPage(prev => prev - 1)}
					>
						Previous
					</Button>
					<div className="flex space-x-1">
						{Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
							const page = i + Math.max(1, currentPage - 2);
							if (page > totalPages) return null;
							return (
								<Button
									key={page}
									variant={currentPage === page ? "default" : "outline"}
									onClick={() => setCurrentPage(page)}
									className="w-10"
								>
									{page}
								</Button>
							);
						})}
					</div>
					<Button
						variant="outline"
						disabled={currentPage === totalPages}
						onClick={() => setCurrentPage(prev => prev + 1)}
					>
						Next
					</Button>
				</div>
			)}
		</div>
	);
}