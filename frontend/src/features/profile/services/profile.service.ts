
import api from "../../../api/axiosInstance";

import type {
    UpdateUserRequest,
    UpdateUsernameRequest,
    UserProfileResponse
} from "../types/profile.types";

export const getMyProfile = async (): Promise<UserProfileResponse> => {
    const response = await api.get<UserProfileResponse>(
        "/api/users/me/profile"
    );

    return response.data;
};

export const updateMyProfile = async (
    request: UpdateUserRequest
): Promise<{ name: string }> => {
    const response = await api.put<{ name: string }>(
        "/api/users/me",
        request
    );

    return response.data;
};

export const updateMyUsername = async (
    request: UpdateUsernameRequest
): Promise<{ username: string }> => {
    const response = await api.put<{ username: string }>(
        "/api/users/me/username",
        request
    );

    return response.data;
};
