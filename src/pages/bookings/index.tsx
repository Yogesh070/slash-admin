import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import bookingService from "@/api/services/bookingService";
import type { Booking, BookingStatus } from "#/entity";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Badge } from "@/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Icon } from "@/components/icon";
import { Search, Calendar, Clock, Users, MapPin, Plus } from "lucide-react";

const ITEMS_PER_PAGE = 12;

export default function BookingsPage() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	
	const [statusFilter, setStatusFilter] = useState<BookingStatus | "ALL">("ALL");
	const [currentPage, setCurrentPage] = useState(1);
	const [dateFilter, setDateFilter] = useState("");

	const { data, isLoading, error } = useQuery({
		queryKey: ['bookings', { 
			page: currentPage, 
			limit: ITEMS_PER_PAGE, 
			status: statusFilter === "ALL" ? undefined : statusFilter,
			start_date: dateFilter || undefined,
		}],
		queryFn: () => bookingService.listBookings({
			page: currentPage,
			limit: ITEMS_PER_PAGE,
			status: statusFilter === "ALL" ? undefined : statusFilter,
			start_date: dateFilter || undefined,
		}),
	});

	const bookings = data?.items || [];
	const totalPages = data ? Math.ceil(data.total / ITEMS_PER_PAGE) : 0;

	const getStatusColor = (status: BookingStatus) => {
		switch (status) {
			case 'PENDING': return 'bg-yellow-100 text-yellow-800';
			case 'CONFIRMED': return 'bg-green-100 text-green-800';
			case 'CHECKED_IN': return 'bg-blue-100 text-blue-800';
			case 'COMPLETED': return 'bg-gray-100 text-gray-800';
			case 'CANCELLED': return 'bg-red-100 text-red-800';
			case 'NO_SHOW': return 'bg-red-100 text-red-800';
			default: return 'bg-gray-100 text-gray-800';
		}
	};

	const formatTime = (time: string) => {
		return new Date(`2000-01-01T${time}`).toLocaleTimeString([], { 
			hour: '2-digit', 
			minute: '2-digit' 
		});
	};

	const formatDate = (dateStr: string) => {
		return new Date(dateStr).toLocaleDateString([], {
			weekday: 'short',
			month: 'short',
			day: 'numeric'
		});
	};

	if (error) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-center">
					<h2 className="text-lg font-semibold text-red-600">Error loading bookings</h2>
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
					<h1 className="text-3xl font-bold">Bookings</h1>
					<p className="text-gray-600">Manage facility bookings and reservations</p>
				</div>
				<Button onClick={() => navigate('/bookings/create')}>
					<Plus className="w-4 h-4 mr-2" />
					New Booking
				</Button>
			</div>

			{/* Filters */}
			<div className="flex flex-col sm:flex-row gap-4">
				<Input
					type="date"
					value={dateFilter}
					onChange={(e) => setDateFilter(e.target.value)}
					className="w-48"
					placeholder="Filter by date"
				/>
				<Select 
					value={statusFilter} 
					onValueChange={(value) => setStatusFilter(value as BookingStatus | "ALL")}
				>
					<SelectTrigger className="w-48">
						<SelectValue placeholder="Filter by status" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="ALL">All Statuses</SelectItem>
						<SelectItem value="PENDING">Pending</SelectItem>
						<SelectItem value="CONFIRMED">Confirmed</SelectItem>
						<SelectItem value="CHECKED_IN">Checked In</SelectItem>
						<SelectItem value="COMPLETED">Completed</SelectItem>
						<SelectItem value="CANCELLED">Cancelled</SelectItem>
						<SelectItem value="NO_SHOW">No Show</SelectItem>
					</SelectContent>
				</Select>
			</div>

			{/* Loading State */}
			{isLoading && (
				<div className="space-y-4">
					{Array.from({ length: 6 }).map((_, index) => (
						<Card key={index} className="animate-pulse">
							<CardHeader>
								<div className="flex items-center justify-between">
									<div className="h-6 bg-gray-200 rounded w-1/4"></div>
									<div className="h-6 bg-gray-200 rounded w-20"></div>
								</div>
							</CardHeader>
							<CardContent>
								<div className="space-y-2">
									<div className="h-4 bg-gray-200 rounded w-3/4"></div>
									<div className="h-4 bg-gray-200 rounded w-1/2"></div>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}

			{/* Bookings List */}
			{!isLoading && (
				<div className="space-y-4">
					{bookings.map((booking: Booking) => (
						<Card 
							key={booking.id} 
							className="hover:shadow-md transition-shadow cursor-pointer"
							onClick={() => navigate(`/bookings/${booking.id}`)}
						>
							<CardHeader>
								<div className="flex items-center justify-between">
									<div>
										<CardTitle className="flex items-center space-x-2">
											<span>Booking #{booking.id}</span>
											<Badge className={getStatusColor(booking.status)}>
												{booking.status.toLowerCase()}
											</Badge>
										</CardTitle>
										<p className="text-sm text-gray-600 mt-1">
											{booking.contact_name} ({booking.contact_email})
										</p>
									</div>
									<div className="text-right">
										<p className="text-lg font-semibold">
											{booking.currency_code} {booking.total_amount}
										</p>
										<p className="text-sm text-gray-500">
											Created {new Date(booking.created_at).toLocaleDateString()}
										</p>
									</div>
								</div>
							</CardHeader>
							<CardContent>
								<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
									<div className="flex items-center text-sm">
										<Calendar className="w-4 h-4 mr-2 text-gray-400" />
										<span>{formatDate(booking.booking_date)}</span>
									</div>
									<div className="flex items-center text-sm">
										<Clock className="w-4 h-4 mr-2 text-gray-400" />
										<span>{formatTime(booking.start_time)} - {formatTime(booking.end_time)}</span>
									</div>
									<div className="flex items-center text-sm">
										<Users className="w-4 h-4 mr-2 text-gray-400" />
										<span>{booking.player_count} players</span>
									</div>
									{booking.facility && (
										<div className="flex items-center text-sm">
											<MapPin className="w-4 h-4 mr-2 text-gray-400" />
											<span className="truncate">{booking.facility.name}</span>
										</div>
									)}
								</div>
								
								{booking.court && (
									<div className="mt-3 pt-3 border-t">
										<div className="flex items-center text-sm text-gray-600">
											<Icon icon="lucide:square-dashed-bottom-code" className="w-4 h-4 mr-2" />
											<span>Court: {booking.court.name}</span>
											{booking.court.code && (
												<span className="ml-2 px-2 py-1 bg-gray-100 rounded text-xs">
													{booking.court.code}
												</span>
											)}
										</div>
									</div>
								)}

								{booking.special_requests && (
									<div className="mt-3 pt-3 border-t">
										<p className="text-sm text-gray-600">
											<span className="font-medium">Special Requests:</span> {booking.special_requests}
										</p>
									</div>
								)}

								{booking.equipment_needed && booking.equipment_needed.length > 0 && (
									<div className="mt-3 pt-3 border-t">
										<div className="flex items-center space-x-2">
											<span className="text-sm font-medium text-gray-600">Equipment:</span>
											<div className="flex flex-wrap gap-1">
												{booking.equipment_needed.map((equipment, index) => (
													<Badge key={index} variant="secondary" className="text-xs">
														{equipment}
													</Badge>
												))}
											</div>
										</div>
									</div>
								)}
							</CardContent>
						</Card>
					))}
				</div>
			)}

			{/* Empty State */}
			{!isLoading && bookings.length === 0 && (
				<div className="flex flex-col items-center justify-center h-64">
					<Icon icon="lucide:calendar-x" size={48} className="text-gray-400 mb-4" />
					<h2 className="text-lg font-semibold text-gray-600">No bookings found</h2>
					<p className="text-gray-500 mb-4">
						{statusFilter !== "ALL" || dateFilter
							? "Try adjusting your filters" 
							: "No bookings have been made yet"
						}
					</p>
					{statusFilter === "ALL" && !dateFilter && (
						<Button onClick={() => navigate('/bookings/create')}>
							<Plus className="w-4 h-4 mr-2" />
							Create First Booking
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