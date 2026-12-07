
import api from "../../../api/axiosInstance";

import type { UserSearchResponse } from "../types/user-search.types";

export const searchUsers = async (
    username: string
): Promise<UserSearchResponse[]> => {
    const response = await api.get<UserSearchResponse[]>(
        "/api/users/search",
        {
            params: { username },
        }
    );

    return response.data;
};
