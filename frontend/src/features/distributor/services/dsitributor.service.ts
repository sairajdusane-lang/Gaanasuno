import distributorAxiosInstance from "../../../api/distributorAxiosInstance";

import type {
    DistributorRegistrationRequest,
    DistributorRegistrationResponse,
    DistributorProfile,
} from "../types/distributor.types";

export const registerDistributor = async (
    request: DistributorRegistrationRequest
): Promise<DistributorRegistrationResponse> => {

    const response = await distributorAxiosInstance.post<DistributorRegistrationResponse>(
        "/api/distributors/register",
        request
    );

    return response.data;
};

export const getMyDistributorProfile = async (): Promise<DistributorProfile> => {

    const response = await distributorAxiosInstance.get<DistributorProfile>(
        "/api/distributors/me"
    );

    return response.data;
};

export const updateDistributorProfile = async (
    request: Partial<DistributorRegistrationRequest>
): Promise<DistributorProfile> => {

    const response = await distributorAxiosInstance.put<DistributorProfile>(
        "/api/distributors/me",
        request
    );

    return response.data;
};