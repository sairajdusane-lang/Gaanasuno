
import api from "../../../api/axiosInstance";

import type {
    UpdatePreferencesRequest,
    MusicLanguage,
    MusicGenre,
} from "../types/preferences.types";

interface UserPreferenceResponse {
    preferredLanguages: MusicLanguage[];
    favouriteGenres: MusicGenre[];
}

// Get currently logged-in user's preferences
export const getMyPreferences = async (): Promise<UserPreferenceResponse> => {
    const response = await api.get<UserPreferenceResponse>(
        "/api/users/me/preferences"
    );

    return response.data;
};

// Update currently logged-in user's preferences
export const updateMyPreferences = async (
    request: UpdatePreferencesRequest
): Promise<void> => {
    await api.put(
        "/api/users/me/preferences",
        request
    );
};
