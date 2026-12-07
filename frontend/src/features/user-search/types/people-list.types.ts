export interface UserSummaryResponse {
    id: number;
    name: string;
    followedByMe: boolean;
}

export interface UserListResponse {
    users: UserSummaryResponse[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    hasNext: boolean;
}