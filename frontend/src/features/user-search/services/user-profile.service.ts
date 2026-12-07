
import api from "../../../api/axiosInstance";

import type { UserProfileResponse } from "../types/user-profile.types";

// Fetch another user's public profile
export const getUserProfile = async (
    userId: number
): Promise<UserProfileResponse> => {
    const response = await api.get<UserProfileResponse>(
        `/api/users/${userId}/profile`
    );

    return response.data;
};

// Follow a user
export const followUser = async (userId: number): Promise<void> => {
    await api.post(`/api/users/${userId}/follow`);
};

// Unfollow a user
export const unfollowUser = async (userId: number): Promise<void> => {
    await api.delete(`/api/users/${userId}/follow`);
};
