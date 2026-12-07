
import playlistAxiosInstance from "../../../api/playlistAxiosInstance";

import type {
    CreatePlaylistRequest,
    UpdatePlaylistRequest,
    PlaylistResponse,
    PlaylistDetailResponse,
    AddSongToPlaylistRequest,
    AddAlbumToPlaylistRequest,
    ReorderPlaylistTracksRequest,
} from "../types/playlist.types";

export const createPlaylist = async (
    request: CreatePlaylistRequest
): Promise<PlaylistResponse> => {
    const response = await playlistAxiosInstance.post(
        "/playlists",
        request
    );
    return response.data;
};

export const getMyPlaylists = async (): Promise<PlaylistResponse[]> => {
    const response = await playlistAxiosInstance.get("/playlists");
    return response.data;
};

export const getPlaylistDetails = async (
    playlistId: number
): Promise<PlaylistDetailResponse> => {
    const response = await playlistAxiosInstance.get(
        `/playlists/${playlistId}`
    );
    return response.data;
};

export const updatePlaylist = async (
    playlistId: number,
    request: UpdatePlaylistRequest
): Promise<PlaylistResponse> => {
    const response = await playlistAxiosInstance.put(
        `/playlists/${playlistId}`,
        request
    );
    return response.data;
};

export const deletePlaylist = async (
    playlistId: number
): Promise<void> => {
    await playlistAxiosInstance.delete(`/playlists/${playlistId}`);
};

export const addSongToPlaylist = async (
    playlistId: number,
    request: AddSongToPlaylistRequest
): Promise<void> => {
    await playlistAxiosInstance.post(
        `/playlists/${playlistId}/songs`,
        request
    );
};

export const addAlbumToPlaylist = async (
    playlistId: number,
    request: AddAlbumToPlaylistRequest
): Promise<void> => {
    await playlistAxiosInstance.post(
        `/playlists/${playlistId}/albums`,
        request
    );
};

export const removeSongFromPlaylist = async (
    playlistId: number,
    playlistTrackId: number
): Promise<void> => {
    await playlistAxiosInstance.delete(
        `/playlists/${playlistId}/tracks/${playlistTrackId}`
    );
};

export const reorderPlaylistTracks = async (
    playlistId: number,
    request: ReorderPlaylistTracksRequest
): Promise<void> => {
    await playlistAxiosInstance.put(
        `/playlists/${playlistId}/tracks/reorder`,
        request
    );
};
