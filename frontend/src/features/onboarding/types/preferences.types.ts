
export type MusicLanguage =
    | "ENGLISH"
    | "HINDI"
    | "MARATHI"
    | "PUNJABI"
    | "TAMIL"
    | "TELUGU"
    | "KANNADA"
    | "MALAYALAM"
    | "BENGALI"
    | "GUJARATI"
    | "URDU";

export type MusicGenre =
    | "CLASSICAL"
    | "ROCK"
    | "POP"
    | "JAZZ"
    | "INDIE"
    | "HIP_HOP"
    | "BOLLYWOOD"
    | "ELECTRONIC"
    | "DEVOTIONAL"
    | "FOLK";

export interface UpdatePreferencesRequest {
    preferredLanguages: MusicLanguage[];
    favouriteGenres: MusicGenre[];
}
