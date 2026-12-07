
export interface UserPreferences {
    preferredLanguages: string[];
    favouriteGenres: string[];
}

export interface UserProfileResponse {
    id: number;
    name: string;
    username: string | null;
    phoneNumber: string;
    email: string | null;
    followersCount: number;
    followingCount: number;
    preferences: UserPreferences;
}

export interface UpdateUserRequest {
    name: string;
}

export interface UpdateUsernameRequest {
    username: string;
}
