
export type AlbumSubmissionStatus =
    | "PENDING_REVIEW"
    | "APPROVED"
    | "REJECTED";

export type TrackArtistCreditRole =
    | "SINGER"
    | "COMPOSER"
    | "LYRICIST"
    | "MUSIC_DIRECTOR"
    | "PRODUCER";

export interface TrackArtistCreditRequest {
    artistName: string;
    role: TrackArtistCreditRole;
}

export interface AlbumSubmissionRequest {
    album: {
        title: string;
        description?: string;
        coverImageUrl?: string;
        releaseDate?: string;
        language?: string;
        genre?: string;
    };
    tracks: {
        title: string;
        trackNumber: number;
        durationSeconds?: number;
        isrc?: string;
        coverImageUrl?: string;
        artistCredits: TrackArtistCreditRequest[];
    }[];
}

export interface AlbumSubmissionTrackResponse {
    trackId: number;
    title: string;
    trackNumber: number;
}

export interface AlbumSubmissionResponse {
    submissionId: number;
    distributorId: number;
    albumTitle: string;
    status: AlbumSubmissionStatus;
    totalTracks: number;
    createdAt: string;
    tracks: AlbumSubmissionTrackResponse[];
}



export interface ArtistCreditResponse {
    creditId: number;
    artistName: string;
    role: TrackArtistCreditRole;
    catalogPersonId: number | null;
}

export interface AlbumSubmissionTrackDetail {
    trackId: number;
    title: string;
    trackNumber: number;
    durationSeconds: number | null;
    isrc: string | null;
    coverImageUrl: string | null;
    catalogSongId: number | null;
    artistCredits: ArtistCreditResponse[];
}

export interface UpdateAlbumSubmissionRequest {
    title: string;
    description?: string;
    coverImageUrl?: string;
    releaseDate?: string;
    language?: string;
    genre?: string;
}

export interface UpdateSubmissionTrackRequest {
    title: string;
    trackNumber: number;
    durationSeconds?: number;
    isrc?: string;
    coverImageUrl?: string;
}

export interface AddSubmissionTrackRequest {
    title: string;
    trackNumber: number;
    durationSeconds?: number;
    isrc?: string;
    coverImageUrl?: string;
}

export interface AddSubmissionArtistCreditRequest {
    artistName: string;
    role: TrackArtistCreditRole;
}

export interface UpdateSubmissionArtistCreditRequest {
    role: TrackArtistCreditRole;
}

export interface AddSubmissionArtistCreditResponse {
    submission: AlbumSubmissionDetailResponse;
    artistResolved: boolean;
    requiresManualCreation: boolean;
    message: string;
}



export interface TrackArtistCreditDetailResponse {
    creditId: number;
    artistName: string;
    role: TrackArtistCreditRole;
    catalogPersonId: number | null;
    resolved: boolean;
}

export interface AlbumSubmissionTrackDetailResponse {
    trackId: number;
    title: string;
    trackNumber: number;
    durationSeconds: number | null;
    isrc: string | null;
    coverImageUrl: string | null;
    artistCredits: TrackArtistCreditDetailResponse[];
}

export interface AlbumSubmissionDetailResponse {
    submissionId: number;
    distributorId: number;
    distributorName: string;
    distributorEmail: string;
    title: string;
    description: string | null;
    coverImageUrl: string | null;
    releaseDate: string | null;
    language: string | null;
    genre: string | null;
    status: AlbumSubmissionStatus;
    rejectionReason: string | null;
    reviewedByUserId: number | null;
    reviewedAt: string | null;
    tracks: AlbumSubmissionTrackDetailResponse[];
    createdAt: string;
    updatedAt: string;
    catalogAlbumId: number | null;
    publishedAt: string | null;
}

export interface UpdateAlbumSubmissionRequest {
    title: string;
    description?: string;
    coverImageUrl?: string;
    releaseDate?: string;
    language?: string;
    genre?: string;
}

export interface UpdateSubmissionTrackRequest {
    title: string;
    trackNumber: number;
    durationSeconds?: number;
    isrc?: string;
    coverImageUrl?: string;
}

export interface AddSubmissionTrackRequest {
    title: string;
    trackNumber: number;
    durationSeconds?: number;
    isrc?: string;
    coverImageUrl?: string;
}

export interface AddSubmissionArtistCreditRequest {
    artistName: string;
    role: TrackArtistCreditRole;
}

export interface UpdateSubmissionArtistCreditRequest {
    role: TrackArtistCreditRole;
}

export interface AddSubmissionArtistCreditResponse {
    submission: AlbumSubmissionDetailResponse;
    artistResolved: boolean;
    requiresManualCreation: boolean;
    message: string;
}
