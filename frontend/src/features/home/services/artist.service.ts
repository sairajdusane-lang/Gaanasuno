
import catalogAxiosInstance from "../../../api/catalogAxiosInstance";

export interface Artist {
    id: number;
    name: string;
    bio?: string;
    profileImageUrl?: string;
    roles?: string[];
    createdAt?: string;
    updatedAt?: string;
}

export interface ArtistSongCredit {
    songId: number;
    songTitle: string;
    role: string;
}

export interface ArtistMusic {
    id: number;
    name: string;
    bio?: string;
    profileImageUrl?: string;
    roles: string[];
    musicCredits: ArtistSongCredit[];
}

export const getArtistById = async (
    artistId: number
): Promise<Artist> => {
    const response = await catalogAxiosInstance.get<Artist>(
        `/api/catalog/people/${artistId}`
    );

    return response.data;
};

export const getArtistMusic = async (
    artistId: number
): Promise<ArtistMusic> => {
    const response = await catalogAxiosInstance.get<ArtistMusic>(
        `/api/catalog/discover/people/${artistId}`
    );

    return response.data;
};


export interface ArtistAlbum {
    albumId: number;
    title: string;
    coverImageUrl?: string;
    releaseDate?: string;
    language?: string;
    genre?: string;
}

export const getArtistAlbums = async (
    artistId: number
): Promise<ArtistAlbum[]> => {
    const response = await catalogAxiosInstance.get<ArtistAlbum[]>(
        `/api/catalog/people/${artistId}/albums`
    );
    return response.data;
};