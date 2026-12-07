
export interface UserResponse {
    id: number;
    phoneNumber: string;
    name: string;
    username: string | null;
    role: string;
}

export interface UpdateUserRequest {
    name: string;
}
