import { useParams, useNavigate } from "react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import bookingService from "@/api/services/bookingService";
import type { Booking } from "#/entity";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Icon } from "@/components/icon";
import { toast } from "sonner";
import { 
	ArrowLeft, 
	Edit, 
	Calendar, 
	Clock, 
	Users, 
	MapPin, 
	Phone, 
	Mail,
	CreditCard,
	CheckCircle,
	XCircle,
	User
} from "lucide-react";

export default function BookingDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { t } = useTranslation();
	
	const bookingId = parseInt(id || '0', 10);

	const { data: booking, isLoading, error, refetch } = useQuery({
		queryKey: ['booking', bookingId],
		queryFn: () => bookingService.getBookingById(bookingId),
		enabled: !!bookingId,
	});

	const cancelMutation = useMutation({
		mutationFn: (data: { reason: string }) => bookingService.cancelBooking(bookingId, data),
		onSuccess: () => {
			toast.success('Booking cancelled successfully');
			refetch();
		},
		onError: (error: any) => {
			toast.error(error.message || 'Failed to cancel booking');
		},
	});

	const checkInMutation = useMutation({
		mutationFn: (data: { checked_in_by: number; notes?: string }) => 
			bookingService.checkInBooking(bookingId, data),
		onSuccess: () => {
			toast.success('Booking checked in successfully');
			refetch();
		},
		onError: (error: any) => {
			toast.error(error.message || 'Failed to check in booking');
		},
	});

	const completeMutation = useMutation({
		mutationFn: (data: { notes?: string }) => bookingService.completeBooking(bookingId, data),
		onSuccess: () => {
			toast.success('Booking completed successfully');
			refetch();
		},
		onError: (error: any) => {
			toast.error(error.message || 'Failed to complete booking');
		},
	});

	const getStatusColor = (status: string) => {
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
			weekday: 'long',
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		});
	};

	const handleCancel = () => {
		const reason = prompt('Please provide a reason for cancellation:');
		if (reason) {
			cancelMutation.mutate({ reason });
		}
	};

	const handleCheckIn = () => {
		// For demo purposes, using a fixed user ID. In real app, get from auth context
		checkInMutation.mutate({ 
			checked_in_by: 1, 
			notes: `Checked in at ${new Date().toLocaleTimeString()}` 
		});
	};

	const handleComplete = () => {
		completeMutation.mutate({ 
			notes: `Completed at ${new Date().toLocaleTimeString()}` 
		});
	};

	if (error || (!isLoading && !booking)) {
		return (
			<div className="p-6">
				<div className="flex items-center justify-center h-64">
					<div className="text-center">
						<h2 className="text-lg font-semibold text-red-600">Booking not found</h2>
						<p className="text-gray-600">The booking you're looking for doesn't exist</p>
						<Button className="mt-4" onClick={() => navigate('/bookings')}>
							<ArrowLeft className="w-4 h-4 mr-2" />
							Back to Bookings
						</Button>
					</div>
				</div>
			</div>
		);
	}

	if (isLoading) {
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

	const canCancel = booking.status === 'PENDING' || booking.status === 'CONFIRMED';
	const canCheckIn = booking.status === 'CONFIRMED';
	const canComplete = booking.status === 'CHECKED_IN';

	return (
		<div className="p-6 space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div className="flex items-center space-x-4">
					<Button variant="outline" onClick={() => navigate('/bookings')}>
						<ArrowLeft className="w-4 h-4" />
					</Button>
					<div>
						<div className="flex items-center space-x-2">
							<h1 className="text-3xl font-bold">Booking #{booking.id}</h1>
							<Badge className={getStatusColor(booking.status)}>
								{booking.status.toLowerCase()}
							</Badge>
						</div>
						<p className="text-gray-600">
							{booking.contact_name} - {formatDate(booking.booking_date)}
						</p>
					</div>
				</div>
				<div className="flex space-x-2">
					{canCheckIn && (
						<Button 
							onClick={handleCheckIn}
							disabled={checkInMutation.isPending}
						>
							<CheckCircle className="w-4 h-4 mr-2" />
							Check In
						</Button>
					)}
					{canComplete && (
						<Button 
							onClick={handleComplete}
							disabled={completeMutation.isPending}
						>
							<CheckCircle className="w-4 h-4 mr-2" />
							Complete
						</Button>
					)}
					{canCancel && (
						<Button 
							variant="destructive" 
							onClick={handleCancel}
							disabled={cancelMutation.isPending}
						>
							<XCircle className="w-4 h-4 mr-2" />
							Cancel
						</Button>
					)}
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Main Content */}
				<div className="lg:col-span-2">
					<Tabs defaultValue="details" className="space-y-4">
						<TabsList>
							<TabsTrigger value="details">Details</TabsTrigger>
							<TabsTrigger value="players">Players</TabsTrigger>
							{booking.add_ons && booking.add_ons.length > 0 && (
								<TabsTrigger value="addons">Add-ons</TabsTrigger>
							)}
						</TabsList>

						<TabsContent value="details" className="space-y-4">
							{/* Booking Details */}
							<Card>
								<CardHeader>
									<CardTitle>Booking Information</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<div className="flex items-center">
											<Calendar className="w-5 h-5 mr-3 text-gray-400" />
											<div>
												<p className="text-sm text-gray-500">Date</p>
												<p className="font-medium">{formatDate(booking.booking_date)}</p>
											</div>
										</div>
										<div className="flex items-center">
											<Clock className="w-5 h-5 mr-3 text-gray-400" />
											<div>
												<p className="text-sm text-gray-500">Time</p>
												<p className="font-medium">
													{formatTime(booking.start_time)} - {formatTime(booking.end_time)}
												</p>
											</div>
										</div>
										<div className="flex items-center">
											<Users className="w-5 h-5 mr-3 text-gray-400" />
											<div>
												<p className="text-sm text-gray-500">Players</p>
												<p className="font-medium">{booking.player_count}</p>
											</div>
										</div>
										<div className="flex items-center">
											<CreditCard className="w-5 h-5 mr-3 text-gray-400" />
											<div>
												<p className="text-sm text-gray-500">Total Amount</p>
												<p className="font-medium">
													{booking.currency_code} {booking.total_amount}
												</p>
											</div>
										</div>
									</div>
								</CardContent>
							</Card>

							{/* Facility & Court Info */}
							<Card>
								<CardHeader>
									<CardTitle className="flex items-center">
										<MapPin className="w-5 h-5 mr-2" />
										Venue Information
									</CardTitle>
								</CardHeader>
								<CardContent className="space-y-3">
									{booking.facility && (
										<div>
											<p className="text-sm text-gray-500">Facility</p>
											<p className="font-medium">{booking.facility.name}</p>
											{booking.facility.address && (
												<p className="text-sm text-gray-600">
													{booking.facility.address.city}, {booking.facility.address.state_province}
												</p>
											)}
										</div>
									)}
									{booking.court && (
										<div>
											<p className="text-sm text-gray-500">Court</p>
											<div className="flex items-center space-x-2">
												<p className="font-medium">{booking.court.name}</p>
												{booking.court.code && (
													<Badge variant="secondary">{booking.court.code}</Badge>
												)}
											</div>
										</div>
									)}
								</CardContent>
							</Card>

							{/* Special Requests */}
							{booking.special_requests && (
								<Card>
									<CardHeader>
										<CardTitle>Special Requests</CardTitle>
									</CardHeader>
									<CardContent>
										<p className="text-gray-700">{booking.special_requests}</p>
									</CardContent>
								</Card>
							)}

							{/* Equipment */}
							{booking.equipment_needed && booking.equipment_needed.length > 0 && (
								<Card>
									<CardHeader>
										<CardTitle>Equipment Needed</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="flex flex-wrap gap-2">
											{booking.equipment_needed.map((equipment, index) => (
												<Badge key={index} variant="outline">
													{equipment}
												</Badge>
											))}
										</div>
									</CardContent>
								</Card>
							)}
						</TabsContent>

						<TabsContent value="players" className="space-y-4">
							<Card>
								<CardHeader>
									<CardTitle>Player Information</CardTitle>
								</CardHeader>
								<CardContent>
									<div className="space-y-4">
										{booking.player_names && booking.player_names.length > 0 ? (
											<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
												{booking.player_names.map((name, index) => (
													<div key={index} className="flex items-center p-3 bg-gray-50 rounded">
														<User className="w-4 h-4 mr-3 text-gray-400" />
														<div>
															<p className="font-medium">{name}</p>
															{booking.player_emails && booking.player_emails[index] && (
																<p className="text-sm text-gray-500">
																	{booking.player_emails[index]}
																</p>
															)}
															{booking.player_phones && booking.player_phones[index] && (
																<p className="text-sm text-gray-500">
																	{booking.player_phones[index]}
																</p>
															)}
														</div>
													</div>
												))}
											</div>
										) : (
											<p className="text-gray-500">No player details provided</p>
										)}
									</div>
								</CardContent>
							</Card>
						</TabsContent>

						{booking.add_ons && booking.add_ons.length > 0 && (
							<TabsContent value="addons" className="space-y-4">
								<Card>
									<CardHeader>
										<CardTitle>Add-ons</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="space-y-3">
											{booking.add_ons.map((addon, index) => (
												<div key={index} className="flex items-center justify-between p-3 border rounded">
													<div>
														<p className="font-medium">{addon.name}</p>
														<p className="text-sm text-gray-500">{addon.category}</p>
														{addon.description && (
															<p className="text-sm text-gray-600">{addon.description}</p>
														)}
													</div>
													<div className="text-right">
														<p className="font-medium">
															{booking.currency_code} {addon.unit_price} x {addon.quantity}
														</p>
														<p className="text-sm text-gray-500">
															Total: {booking.currency_code} {addon.unit_price * addon.quantity}
														</p>
													</div>
												</div>
											))}
										</div>
									</CardContent>
								</Card>
							</TabsContent>
						)}
					</Tabs>
				</div>

				{/* Sidebar */}
				<div className="space-y-4">
					{/* Contact Info */}
					<Card>
						<CardHeader>
							<CardTitle>Contact Information</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<div className="flex items-center text-sm">
								<User className="w-4 h-4 mr-2 text-gray-400" />
								<div>
									<p className="font-medium">{booking.contact_name}</p>
								</div>
							</div>
							<div className="flex items-center text-sm">
								<Mail className="w-4 h-4 mr-2 text-gray-400" />
								<a href={`mailto:${booking.contact_email}`} className="text-blue-600 hover:underline">
									{booking.contact_email}
								</a>
							</div>
							{booking.contact_phone && (
								<div className="flex items-center text-sm">
									<Phone className="w-4 h-4 mr-2 text-gray-400" />
									<a href={`tel:${booking.contact_phone}`} className="text-blue-600 hover:underline">
										{booking.contact_phone}
									</a>
								</div>
							)}
						</CardContent>
					</Card>

					{/* Booking Timeline */}
					<Card>
						<CardHeader>
							<CardTitle>Booking Timeline</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3 text-sm">
							<div className="flex items-center justify-between">
								<span className="text-gray-500">Created</span>
								<span>{new Date(booking.created_at).toLocaleDateString()}</span>
							</div>
							<div className="flex items-center justify-between">
								<span className="text-gray-500">Last Updated</span>
								<span>{new Date(booking.updated_at).toLocaleDateString()}</span>
							</div>
							<div className="flex items-center justify-between">
								<span className="text-gray-500">UUID</span>
								<span className="font-mono text-xs">{booking.uuid}</span>
							</div>
						</CardContent>
					</Card>

					{/* Payment Info */}
					{booking.promotion_code && (
						<Card>
							<CardHeader>
								<CardTitle>Promotion</CardTitle>
							</CardHeader>
							<CardContent>
								<Badge variant="outline">{booking.promotion_code}</Badge>
							</CardContent>
						</Card>
					)}
				</div>
			</div>
		</div>
	);
}