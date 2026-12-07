
import type { UserResponse } from "../../user/types/user.types";

export interface AuthResponse {
    accessToken: string;
    refreshToken: string | null;
    tokenType: string;
    isNewUser: boolean;
    user: UserResponse;
}
