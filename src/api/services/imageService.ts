import apiClient from "../apiClient";
import type { FacilityImage, CourtImage, ImageType } from "#/entity";

// Image Upload Request Types
export interface UploadFacilityImageReq {
	image: File;
	image_type: Exclude<ImageType, 'COURT'>;
	caption?: string;
}

export interface UploadCourtImageReq {
	image: File;
	image_type: Extract<ImageType, 'COURT' | 'AMENITY' | 'ACTION'>;
	caption?: string;
}

export enum ImageApi {
	FacilityImages = "/facilities",
	CourtImages = "/courts",
	Images = "/images",
	SetPrimary = "/images",
}

// Image API calls
const uploadFacilityImage = (facilityId: number, data: UploadFacilityImageReq) => {
	const formData = new FormData();
	formData.append('image', data.image);
	formData.append('image_type', data.image_type);
	if (data.caption) {
		formData.append('caption', data.caption);
	}

	return apiClient.post<FacilityImage>({ 
		url: `${ImageApi.FacilityImages}/${facilityId}/images`,
		data: formData,
		headers: {
			'Content-Type': 'multipart/form-data'
		}
	});
};

const uploadCourtImage = (courtId: number, data: UploadCourtImageReq) => {
	const formData = new FormData();
	formData.append('image', data.image);
	formData.append('image_type', data.image_type);
	if (data.caption) {
		formData.append('caption', data.caption);
	}

	return apiClient.post<CourtImage>({ 
		url: `${ImageApi.CourtImages}/${courtId}/images`,
		data: formData,
		headers: {
			'Content-Type': 'multipart/form-data'
		}
	});
};

const deleteImage = (imageId: number) => 
	apiClient.delete({ url: `${ImageApi.Images}/${imageId}` });

const setPrimaryImage = (imageId: number) => 
	apiClient.put({ url: `${ImageApi.SetPrimary}/${imageId}/primary` });

export default {
	uploadFacilityImage,
	uploadCourtImage,
	deleteImage,
	setPrimaryImage,
};