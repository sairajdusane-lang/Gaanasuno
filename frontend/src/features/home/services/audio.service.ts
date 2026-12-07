import mediaAxiosInstance from "../../../api/mediaAxiosInstance";

export interface PlaybackUrlResponse {
    audioAssetId: number;
    songId: number;
    playbackUrl: string;
    expiresAt: string;
}

export const getPlaybackUrl = async (
    songId: number
): Promise<PlaybackUrlResponse> => {
    const response = await mediaAxiosInstance.get<PlaybackUrlResponse>(
        `/api/audio/play/${songId}`
    );

    return response.data;
};