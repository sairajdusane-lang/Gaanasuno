
export interface CreatePlaylistRequest {
    name: string;
    description?: string;
    isPublic: boolean;
}

export interface UpdatePlaylistRequest {
    name: string;
    description?: string;
    isPublic: boolean;
}

export interface PlaylistResponse {
    playlistId: number;
    userId: number;
    name: string;
    description: string | null;
    isPublic: boolean;
    totalSongs: number;
    createdAt: string;
    updatedAt: string;
}

export interface PlaylistTrackResponse {
    playlistTrackId: number;
    songId: number;
    songTitle: string;
    albumTitle: string | null;
    coverImageUrl: string | null;
    artists: string[];
    durationSeconds: number | null;
    trackOrder: number;
    addedAt: string;
}

export interface PlaylistDetailResponse {
    playlistId: number;
    userId: number;
    name: string;
    description: string | null;
    isPublic: boolean;
    totalSongs: number;
    totalDurationSeconds: number | null;
    tracks: PlaylistTrackResponse[];
    createdAt: string;
    updatedAt: string;
}

export interface AddSongToPlaylistRequest {
    songId: number;
}

export interface AddAlbumToPlaylistRequest {
    albumId: number;
}

export interface ReorderPlaylistTracksRequest {
    playlistTrackIds: number[];
}
