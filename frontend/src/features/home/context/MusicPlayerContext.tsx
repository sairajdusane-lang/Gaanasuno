import {
    createContext,
    useContext,
    useState,
    type ReactNode,
} from "react";
import { getPlaybackUrl } from "../services/audio.service";
import {
    getPublishedSongs,
    type MusicSearchSong,
} from "../services/music-search.service";
import {
    getAllAlbums,
    getAlbumTracks,
} from "../services/album.service";

export interface PlayerSong {
    songId: number;
    title: string;
    subtitle: string;
    image: string;
}

interface MusicPlayerContextType {
    currentSong: PlayerSong | null;
    playbackUrl: string | null;
    isLoading: boolean;
    playbackError: string | null;
    queue: PlayerSong[];
    currentIndex: number;
    recentlyPlayed: PlayerSong[];
    playSong: (song: PlayerSong) => Promise<void>;
    playQueue: (songs: PlayerSong[], startIndex?: number) => Promise<void>;
    playNext: () => Promise<void>;
    playPrevious: () => Promise<void>;
    clearRecentlyPlayed: () => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(
    undefined
);

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
    const [currentSong, setCurrentSong] = useState<PlayerSong | null>(null);
    const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [playbackError, setPlaybackError] = useState<string | null>(null);

    const [queue, setQueue] = useState<PlayerSong[]>([]);
    const [currentIndex, setCurrentIndex] = useState(-1);

    const [recentlyPlayed, setRecentlyPlayed] = useState<PlayerSong[]>(() => {
        try {
            const saved = localStorage.getItem("gaanasuno_recently_played");
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const addToRecentlyPlayed = (song: PlayerSong) => {
        setRecentlyPlayed((previous) => {
            const updated = [
                song,
                ...previous.filter((item) => item.songId !== song.songId),
            ].slice(0, 20);

            localStorage.setItem(
                "gaanasuno_recently_played",
                JSON.stringify(updated)
            );

            return updated;
        });
    };

    const clearRecentlyPlayed = () => {
        setRecentlyPlayed([]);
        localStorage.removeItem("gaanasuno_recently_played");
    };

    const mapCatalogSongToPlayerSong = (
        song: MusicSearchSong,
        coverMap: Map<number, string>
    ): PlayerSong => {
        const artistNames = [
            ...new Set(
                (song.credits || []).map((credit) => credit.personName)
            ),
        ];

        return {
            songId: song.id,
            title: song.title,
            subtitle: artistNames.join(", ") || song.genre || "GaanaSuno",
            image:
                song.coverImageUrl ||
                coverMap.get(song.id) ||
                "https://placehold.co/300x300?text=Song",
        };
    };

    const loadSong = async (song: PlayerSong) => {
        try {
            setIsLoading(true);
            setPlaybackError(null);
            setCurrentSong(song);
            addToRecentlyPlayed(song);
            setPlaybackUrl(null);

            const response = await getPlaybackUrl(song.songId);
            setPlaybackUrl(response.playbackUrl);
        } catch (error) {
            console.error("Failed to get playback URL:", error);
            setPlaybackError("Unable to play this song. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const playSong = async (song: PlayerSong) => {
        try {
            const catalogSongs = await getPublishedSongs();
            const coverMap = new Map<number, string>();

            try {
                const albums = await getAllAlbums();
                await Promise.all(
                    albums.map(async (album) => {
                        if (!album.coverImageUrl) return;
                        const tracks = await getAlbumTracks(album.id);
                        tracks.forEach((track) => {
                            coverMap.set(track.songId, album.coverImageUrl!);
                        });
                    })
                );
            } catch (coverError) {
                console.warn(
                    "Album cover enrichment failed, continuing with queue:",
                    coverError
                );
            }

            const resolvedCurrentSong: PlayerSong = {
                ...song,
                image:
                    song.image ||
                    coverMap.get(song.songId) ||
                    "https://placehold.co/300x300?text=Song",
            };

            const playerSongs = catalogSongs
                .map((item) => mapCatalogSongToPlayerSong(item, coverMap))
                .filter((item) => item.songId !== song.songId);

            // Shuffle the remaining songs
            for (let i = playerSongs.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [playerSongs[i], playerSongs[j]] = [
                    playerSongs[j],
                    playerSongs[i],
                ];
            }

            const smartQueue = [resolvedCurrentSong, ...playerSongs];

            setQueue(smartQueue);
            setCurrentIndex(0);

            await loadSong(resolvedCurrentSong);
        } catch (error) {
            console.error("Failed to create smart queue:", error);

            const fallbackSong: PlayerSong = {
                ...song,
                image: song.image || "https://placehold.co/300x300?text=Song",
            };

            setQueue([fallbackSong]);
            setCurrentIndex(0);

            await loadSong(fallbackSong);
        }
    };

    const playQueue = async (
        songs: PlayerSong[],
        startIndex: number = 0
    ) => {
        if (
            songs.length === 0 ||
            startIndex < 0 ||
            startIndex >= songs.length
        ) {
            return;
        }

        setQueue(songs);
        setCurrentIndex(startIndex);
        await loadSong(songs[startIndex]);
    };

    const playNext = async () => {
        const nextIndex = currentIndex + 1;

        if (nextIndex >= queue.length) return;

        setCurrentIndex(nextIndex);
        await loadSong(queue[nextIndex]);
    };

    const playPrevious = async () => {
        const previousIndex = currentIndex - 1;

        if (previousIndex < 0 || previousIndex >= queue.length) return;

        setCurrentIndex(previousIndex);
        await loadSong(queue[previousIndex]);
    };

    return (
        <MusicPlayerContext.Provider
            value={{
                currentSong,
                playbackUrl,
                isLoading,
                playbackError,
                queue,
                currentIndex,
                recentlyPlayed,
                playSong,
                playQueue,
                playNext,
                playPrevious,
                clearRecentlyPlayed,
            }}
        >
            {children}
        </MusicPlayerContext.Provider>
    );
}

export function useMusicPlayer() {
    const context = useContext(MusicPlayerContext);

    if (!context) {
        throw new Error(
            "useMusicPlayer must be used inside MusicPlayerProvider"
        );
    }

    return context;
}