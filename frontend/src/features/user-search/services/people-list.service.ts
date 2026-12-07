import api from "../../../api/axiosInstance";
import type { UserListResponse } from "../types/people-list.types";

export const getFollowers = async (
    userId: number,
    page: number,
    size: number
): Promise<UserListResponse> => {
    const response = await api.get<UserListResponse>(
        `/api/users/${userId}/followers`,
        {
            params: { page, size }
        }
    );

    return response.data;
};

export const getFollowing = async (
    userId: number,
    page: number,
    size: number
): Promise<UserListResponse> => {
    const response = await api.get<UserListResponse>(
        `/api/users/${userId}/following`,
        {
            params: { page, size }
        }
    );

    return response.data;
};