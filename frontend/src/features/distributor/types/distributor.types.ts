export type DistributorType = "COMPANY" | "INDEPENDENT_ARTIST";

export type DistributorStatus =
    | "PENDING_APPROVAL"
    | "APPROVED"
    | "REJECTED"
    | "SUSPENDED";

export interface DistributorRegistrationRequest {
    distributorType: DistributorType;
    businessName: string;
    contactPersonName: string;
    contactEmail: string;
    contactPhone: string;
    country: string;
    address?: string;
    websiteUrl?: string;
}

export interface DistributorRegistrationResponse {
    id: number;
    userId: number;
    distributorType: DistributorType;
    businessName: string;
    contactPersonName: string;
    contactEmail: string;
    contactPhone: string;
    country: string;
    status: DistributorStatus;
    createdAt: string;
}

export interface DistributorProfile {
    id: number;
    userId: number;
    distributorType: DistributorType;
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