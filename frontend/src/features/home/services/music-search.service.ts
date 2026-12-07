
import catalogAxiosInstance from "../../../api/catalogAxiosInstance";

export interface MusicSearchSong {
    id: number;
    title: string;
    durationSeconds?: number;
    language?: string;
    genre?: string;
    coverImageUrl?: string;
    status?: string;
    credits?: {
        personId: number;
        personName: string;
        role: string;
    }[];
}

export interface MusicSearchAlbum {
    id: number;
    title: string;
    coverImageUrl?: string;
    releaseDate?: string;
    language?: string;
    genre?: string;
}

export interface MusicSearchArtist {
    id: number;
    name: string;
    profileImageUrl?: string;
    roles?: string[];
}

export interface MusicSearchResults {
    songs: MusicSearchSong[];
    albums: MusicSearchAlbum[];
    artists: MusicSearchArtist[];
}

export const searchMusic = async (
    query: string
): Promise<MusicSearchResults> => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
        return { songs: [], albums: [], artists: [] };
    }

    const [songsResult, albumsResult, artistsResult] =
        await Promise.allSettled([
            catalogAxiosInstance.get<MusicSearchSong[]>(
                "/api/catalog/songs/search",
                { params: { title: trimmedQuery } }
            ),
            catalogAxiosInstance.get<MusicSearchAlbum[]>(
                "/api/catalog/albums/search",
                { params: { title: trimmedQuery } }
            ),
            catalogAxiosInstance.get<MusicSearchArtist[]>(
                "/api/catalog/people/search",
                { params: { name: trimmedQuery } }
            ),
        ]);

    return {
        songs: songsResult.status === "fulfilled"
            ? songsResult.value.data
            : [],
        albums: albumsResult.status === "fulfilled"
            ? albumsResult.value.data
            : [],
        artists: artistsResult.status === "fulfilled"
            ? artistsResult.value.data
            : [],
    };
};

export const getPublishedSongs = async (): Promise<MusicSearchSong[]> => {
    const response = await catalogAxiosInstance.get<MusicSearchSong[]>(
        "/api/catalog/songs"
    );

    return response.data;
};
