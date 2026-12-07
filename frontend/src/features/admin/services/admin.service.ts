
import distributorAxiosInstance from "../../../api/distributorAxiosInstance";

export type DistributorStatus =
    | "PENDING_APPROVAL"
    | "APPROVED"
    | "REJECTED"
    | "SUSPENDED";

export interface DistributorApplication {
    id: number;
    userId: number;
    distributorType: "COMPANY" | "INDEPENDENT_ARTIST";
    businessName: string;
    contactPersonName: string;
    contactEmail: string;
    contactPhone: string;
    country: string;
    address: string | null;
    websiteUrl: string | null;
    status: DistributorStatus;
    rejectionReason: string | null;
    reviewedAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface DistributorReviewRequest {
    decision: "APPROVE" | "REJECT";
    rejectionReason?: string | null;
}

export interface DistributorReviewResponse {
    registrationId: number;
    status: DistributorStatus;
    rejectionReason: string | null;
    reviewedAt: string;
    message: string;
}

export const getAllDistributors = async (): Promise<DistributorApplication[]> => {
    const response = await distributorAxiosInstance.get<DistributorApplication[]>(
        "/api/admin/distributors"
    );
    return response.data;
};

export const reviewDistributor = async (
    id: number,
    request: DistributorReviewRequest
): Promise<DistributorReviewResponse> => {
    const response = await distributorAxiosInstance.put<DistributorReviewResponse>(
        `/api/admin/distributors/${id}/review`,
        request
    );
    return response.data;
};

export type AlbumSubmissionStatus =
    | "PENDING_REVIEW"
    | "APPROVED"
    | "REJECTED";

export interface AdminAlbumSubmission {
    submissionId: number;
    distributorId: number;
    albumTitle: string;
    status: AlbumSubmissionStatus;
    totalTracks: number;
    createdAt: string;
}

export interface AlbumSubmissionReviewResponse {
    submissionId: number;
    status: AlbumSubmissionStatus;
    rejectionReason: string | null;
    reviewedAt: string;
    message: string;
}

export const getAllAlbumSubmissions = async (): Promise<AdminAlbumSubmission[]> => {
    const response = await distributorAxiosInstance.get<AdminAlbumSubmission[]>(
        "/api/admin/album-submissions"
    );
    return response.data;
};

export const reviewAlbumSubmission = async (
    id: number,
    request: { decision: "APPROVE" | "REJECT"; rejectionReason?: string | null }
): Promise<AlbumSubmissionReviewResponse> => {
    const response = await distributorAxiosInstance.put<AlbumSubmissionReviewResponse>(
        `/api/admin/album-submissions/${id}/review`,
        request
    );
    return response.data;
};


export interface TrackArtistCreditDetail {
    creditId: number;
    artistName: string;
    role: string;
    catalogPersonId: number | null;
    resolved: boolean;
}

export interface AlbumSubmissionTrackDetail {
    trackId: number;
    title: string;
    trackNumber: number;
    durationSeconds: number | null;
    isrc: string | null;
    artistCredits: TrackArtistCreditDetail[];
}

export interface AlbumPublishingResponse {
    submissionId: number;
    catalogAlbumId: number;
    albumTitle: string;
    status: string;
    tracks: {
        submissionTrackId: number;
        catalogSongId: number;
        title: string;
        trackNumber: number;
    }[];
    publishedAt: string;
    message: string;
}

export interface AlbumSubmissionDetail {
    submissionId: number;
    distributorId: number;
    distributorName: string;
    distributorEmail: string;
    title: string;
    description: string | null;
    coverImageUrl: string | null;
    releaseDate: string | null;
    language: string | null;
    genre: string | null;
    status: "PENDING_REVIEW" | "APPROVED" | "REJECTED";
    rejectionReason: string | null;
    reviewedByUserId: number | null;
    reviewedAt: string | null;
    tracks: AlbumSubmissionTrackDetail[];
    createdAt: string;
    updatedAt: string | null;
    catalogAlbumId: number | null;
    publishedAt: string | null;
}

export const getAlbumSubmissionDetails = async (
    id: number
): Promise<AlbumSubmissionDetail> => {
    const response = await distributorAxiosInstance.get<AlbumSubmissionDetail>(
        `/api/admin/album-submissions/${id}`
    );
    return response.data;
};


export const publishAlbumSubmission = async (
    id: number
): Promise<AlbumPublishingResponse> => {
    const response = await distributorAxiosInstance.post<AlbumPublishingResponse>(
        `/api/admin/album-submissions/${id}/publish`
    );

    return response.data;
};

export const resolveArtistCredit = async (
    submissionId: number,
    trackId: number,
    creditId: number,
    catalogPersonId: number
): Promise<TrackArtistCreditDetail> => {
    const response = await distributorAxiosInstance.put<TrackArtistCreditDetail>(
        `/api/admin/album-submissions/${submissionId}/tracks/${trackId}/artist-credits/${creditId}/resolve`,
        { catalogPersonId }
    );

    return response.data;
};
