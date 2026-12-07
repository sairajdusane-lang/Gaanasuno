import distributorAxiosInstance from "../../../api/distributorAxiosInstance";
import mediaAxiosInstance from "../../../api/mediaAxiosInstance";

import type {
    AlbumSubmissionRequest,
    AlbumSubmissionResponse,
} from "../types/album-submission.types";


import type {
    AlbumSubmissionDetailResponse,
    UpdateAlbumSubmissionRequest,
    UpdateSubmissionTrackRequest,
    AddSubmissionTrackRequest,
    AddSubmissionArtistCreditRequest,
    UpdateSubmissionArtistCreditRequest,
    AddSubmissionArtistCreditResponse,
} from "../types/album-submission.types";

export const submitAlbum = async (
    request: AlbumSubmissionRequest
): Promise<AlbumSubmissionResponse> => {
    const response =
        await distributorAxiosInstance.post<AlbumSubmissionResponse>(
            "/api/distributor/album-submissions",
            request
        );

    return response.data;
};

export const getMyAlbumSubmissions = async (): Promise<
    AlbumSubmissionResponse[]
> => {
    const response =
        await distributorAxiosInstance.get<AlbumSubmissionResponse[]>(
            "/api/distributor/album-submissions"
        );

    return response.data;
};

export const uploadTrackAudio = async (
    submissionId: number,
    trackId: number,
    file: File
): Promise<void> => {
    const formData = new FormData();
    formData.append("file", file);

    await distributorAxiosInstance.post(
        `/api/distributor/album-submissions/${submissionId}/tracks/${trackId}/audio`,
        formData
    );
};

export const uploadArtwork = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await mediaAxiosInstance.post<{
        fileName: string;
        artworkUrl: string;
        contentType: string;
        fileSizeBytes: number;
    }>("/api/artwork/upload", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });

    return response.data.artworkUrl;
};



const submissionUrl = (submissionId: number) =>
    `/api/distributor/album-submissions/${submissionId}`;

export const getAlbumSubmissionDetails = async (
    submissionId: number
): Promise<AlbumSubmissionDetailResponse> => {
    const response =
        await distributorAxiosInstance.get<AlbumSubmissionDetailResponse>(
            submissionUrl(submissionId)
        );

    return response.data;
};

export const updateAlbumSubmission = async (
    submissionId: number,
    request: UpdateAlbumSubmissionRequest
): Promise<AlbumSubmissionDetailResponse> => {
    const response =
        await distributorAxiosInstance.put<AlbumSubmissionDetailResponse>(
            submissionUrl(submissionId),
            request
        );

    return response.data;
};

export const uploadAlbumSubmissionArtwork = async (
    submissionId: number,
    file: File
): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await distributorAxiosInstance.post<string>(
        `${submissionUrl(submissionId)}/artwork`,
        formData
    );

    return response.data;
};

export const updateSubmissionTrack = async (
    submissionId: number,
    trackId: number,
    request: UpdateSubmissionTrackRequest
): Promise<AlbumSubmissionDetailResponse> => {
    const response =
        await distributorAxiosInstance.put<AlbumSubmissionDetailResponse>(
            `${submissionUrl(submissionId)}/tracks/${trackId}`,
            request
        );

    return response.data;
};

export const addSubmissionTrack = async (
    submissionId: number,
    request: AddSubmissionTrackRequest
): Promise<AlbumSubmissionDetailResponse> => {
    const response =
        await distributorAxiosInstance.post<AlbumSubmissionDetailResponse>(
            `${submissionUrl(submissionId)}/tracks`,
            request
        );

    return response.data;
};

export const removeSubmissionTrack = async (
    submissionId: number,
    trackId: number
): Promise<AlbumSubmissionDetailResponse> => {
    const response =
        await distributorAxiosInstance.delete<AlbumSubmissionDetailResponse>(
            `${submissionUrl(submissionId)}/tracks/${trackId}`
        );

    return response.data;
};

export const addSubmissionArtistCredit = async (
    submissionId: number,
    trackId: number,
    request: AddSubmissionArtistCreditRequest
): Promise<AddSubmissionArtistCreditResponse> => {
    const response =
        await distributorAxiosInstance.post<AddSubmissionArtistCreditResponse>(
            `${submissionUrl(submissionId)}/tracks/${trackId}/credits`,
            request
        );

    return response.data;
};

export const updateSubmissionArtistCredit = async (
    submissionId: number,
    trackId: number,
    creditId: number,
    request: UpdateSubmissionArtistCreditRequest
): Promise<AlbumSubmissionDetailResponse> => {
    const response =
        await distributorAxiosInstance.put<AlbumSubmissionDetailResponse>(
            `${submissionUrl(submissionId)}/tracks/${trackId}/credits/${creditId}`,
            request
        );

    return response.data;
};

export const removeSubmissionArtistCredit = async (
    submissionId: number,
    trackId: number,
    creditId: number
): Promise<AlbumSubmissionDetailResponse> => {
    const response =
        await distributorAxiosInstance.delete<AlbumSubmissionDetailResponse>(
            `${submissionUrl(submissionId)}/tracks/${trackId}/credits/${creditId}`
        );

    return response.data;
};

export const manuallyCreateSubmissionArtist = async (
    submissionId: number,
    trackId: number,
    creditId: number
): Promise<AlbumSubmissionDetailResponse> => {
    const response =
        await distributorAxiosInstance.post<AlbumSubmissionDetailResponse>(
            `${submissionUrl(submissionId)}/tracks/${trackId}/credits/${creditId}/create-person`
        );

    return response.data;
};


export const deleteAlbumSubmission = async (
    submissionId: number
): Promise<void> => {
    await distributorAxiosInstance.delete(
        `/api/distributor/album-submissions/${submissionId}`
    );
};