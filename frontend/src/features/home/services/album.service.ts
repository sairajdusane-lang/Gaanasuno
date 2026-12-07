
import catalogAxiosInstance from "../../../api/catalogAxiosInstance";

export interface Album {
    id: number;
    title: string;
    description?: string;
    coverImageUrl?: string;
    releaseDate?: string;
    language?: string;
    genre?: string;
    status?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface AlbumTrack {
    id: number;
    songId: number;
    songTitle: string;
    durationSeconds: number;
    trackNumber: number;
}

export interface SongCredit {
    id: number;
    personId: number;
    personName: string;
    role: string;
}

export interface SongDetails {
    id: number;
    title: string;
    credits: SongCredit[];
}

export const getAlbumById = async (albumId: number): Promise<Album> => {
    const response = await catalogAxiosInstance.get<Album>(
        `/api/catalog/albums/${albumId}`
    );

    return response.data;
};

export const getAlbumTracks = async (
    albumId: number
): Promise<AlbumTrack[]> => {
    const response = await catalogAxiosInstance.get<AlbumTrack[]>(
        `/api/catalog/albums/${albumId}/tracks`
    );

    return response.data;
};


export const getAllAlbums = async (): Promise<Album[]> => {
    const response = await catalogAxiosInstance.get<Album[]>(
        "/api/catalog/albums"
    );

    return response.data;
};


export const getSongDetails = async (
    songId: number
): Promise<SongDetails> => {
    const response = await catalogAxiosInstance.get<SongDetails>(
        `/api/catalog/songs/${songId}`
    );

    return response.data;
};
