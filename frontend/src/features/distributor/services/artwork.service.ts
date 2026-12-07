import axios from "axios";

const mediaAxios = axios.create({
    baseURL: import.meta.env.VITE_MEDIA_API_BASE_URL,
});

export interface ArtworkUploadResponse {
    fileName: string;
    artworkUrl: string;
    contentType: string;
    fileSizeBytes: number;
}

export const uploadArtwork = async (
    file: File
): Promise<ArtworkUploadResponse> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await mediaAxios.post<ArtworkUploadResponse>(
        "/api/artwork/upload",
        formData
    );
    console.log("Artwork upload response:", response.data);
    return response.data;
};