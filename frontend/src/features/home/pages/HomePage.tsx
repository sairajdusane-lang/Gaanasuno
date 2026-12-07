import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import MusicCard from "../components/MusicCard";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import UserSearch from "../../user-search/components/UserSearch";
import { useAuth } from "../../auth/context/auth.context";
import { useMusicPlayer } from "../context/MusicPlayerContext";
import {
    getPublishedSongs,
    type MusicSearchSong,
} from "../services/music-search.service";
import {
    getAllAlbums,
    getAlbumTracks,
} from "../services/album.service";

interface Song {
    songId: number;
    title: string;
    subtitle: string;
    image: string;
}

function HomePage() {
    const { user } = useAuth();
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const [trendingSongs, setTrendingSongs] = useState<MusicSearchSong[]>([]);
    const [trendingLoading, setTrendingLoading] = useState(true);
    const [trendingError, setTrendingError] = useState("");
    const [albumCovers, setAlbumCovers] = useState(
        () => new Map<number, string>()
    );

    useEffect(() => {
        const loadTrendingSongs = async () => {
            try {
                setTrendingLoading(true);

                const [songs, albums] = await Promise.all([
                    getPublishedSongs(),
                    getAllAlbums(),
                ]);

                const coverMap = new Map<number, string>();

                await Promise.all(
                    albums.map(async (album) => {
                        if (!album.coverImageUrl) return;

                        const tracks = await getAlbumTracks(album.id);

                        tracks.forEach((track) => {
                            coverMap.set(track.songId, album.coverImageUrl!);
                        });
                    })
                );

                setAlbumCovers(coverMap);

                const enrichedSongs = songs.map((song) => ({
                    ...song,
                    coverImageUrl:
                        coverMap.get(song.id) || song.coverImageUrl,
                }));

                setTrendingSongs(enrichedSongs);
            } catch (error) {
                console.error("Failed to load trending songs:", error);
                setTrendingError("Unable to load trending music.");
            } finally {
                setTrendingLoading(false);
            }
        };

        loadTrendingSongs();
    }, []);

    const {
        playSong,
        recentlyPlayed,
        clearRecentlyPlayed,
    } = useMusicPlayer();

    const handlePlaySong = (song: Song) => {
        playSong(song);
    };

    const handlePlayCatalogSong = (song: MusicSearchSong) => {
        playSong({
            songId: song.id,
            title: song.title,
            subtitle:
                song.credits
                    ?.filter((credit) => credit.role === "SINGER")
                    .map((credit) => credit.personName)
                    .join(", ") || song.genre || "GaanaSuno",
            image:
                song.coverImageUrl ||
                albumCovers.get(song.id) ||
                "https://placehold.co/300x300?text=Song",
        });
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good morning";
        if (hour < 18) return "Good afternoon";
        return "Good evening";
    };

    return (
        <div className="h-screen bg-gray-950 flex flex-col overflow-hidden text-white relative">
            {/* Subtle Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 right-1/4 w-[520px] h-[520px] bg-green-500/5 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -left-40 w-[480px] h-[480px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="flex flex-1 min-h-0 relative z-10">
                <Sidebar onSearchClick={() => setIsSearchOpen(true)} />

                <main className="flex-1 min-w-0 px-5 md:px-10 pb-36 overflow-y-auto">
                    <TopNavbar onPlaySong={handlePlaySong} />

                    {/* Hero Welcome Banner */}
                    <section className="mt-8 relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-950/60 via-gray-900/90 to-gray-950 p-7 md:p-10 shadow-2xl shadow-black/40">
                        <div className="absolute -right-16 -top-16 w-72 h-72 bg-green-400/10 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute right-8 bottom-4 text-[120px] md:text-[150px] opacity-[0.06] pointer-events-none select-none">
                            🎧
                        </div>

                        <div className="relative z-10 max-w-3xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-widest mb-4">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                <span>Your Music, Your World</span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                                {getGreeting()}, {user?.name || "Music Lover"}!
                            </h1>

                            <p className="text-gray-300/90 mt-3 text-sm sm:text-base max-w-xl leading-relaxed">
                                Stream trending releases, revisit your recent favorites, and explore curated sounds tailored to your vibe.
                            </p>

                            {trendingSongs.length > 0 && (
                                <div className="mt-6 flex flex-wrap items-center gap-4">
                                    <button
                                        onClick={() => handlePlayCatalogSong(trendingSongs[0])}
                                        className="inline-flex items-center gap-2.5 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 font-bold px-6 py-3 rounded-full shadow-lg shadow-green-500/20 hover:shadow-green-500/30 hover:scale-105 transition-all duration-200 text-sm"
                                    >
                                        <span>▶</span>
                                        <span>Play Trending Mix</span>
                                    </button>

                                    <span className="text-xs text-gray-400 bg-gray-950/60 border border-gray-800/80 px-4 py-2.5 rounded-full tabular-nums">
                                        🔥 {trendingSongs.length} tracks live now
                                    </span>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Recently Played Section */}
                    <section className="mt-12">
                        <div className="flex items-center justify-between gap-4 mb-6">
                            <div className="flex items-center gap-3">
                                <h2 className="text-xl md:text-2xl font-bold text-white">
                                    Recently Played
                                </h2>
                                {recentlyPlayed.length > 0 && (
                                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-900 border border-gray-800 text-gray-400 tabular-nums">
                                        {recentlyPlayed.length}
                                    </span>
                                )}
                            </div>

                            {recentlyPlayed.length > 0 && (
                                <button
                                    onClick={() => {
                                        if (window.confirm("Clear your recently played history?")) {
                                            clearRecentlyPlayed();
                                        }
                                    }}
                                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 rounded-full bg-gray-900 hover:bg-red-500/10 border border-gray-800 hover:border-red-500/30 text-gray-400 hover:text-red-400 transition"
                                >
                                    <span>✕</span>
                                    <span>Clear History</span>
                                </button>
                            )}
                        </div>

                        {recentlyPlayed.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                                {recentlyPlayed.map((song) => {
                                    const albumCover = albumCovers.get(song.songId);

                                    return (
                                        <MusicCard
                                            key={song.songId}
                                            {...song}
                                            image={
                                                albumCover ||
                                                song.image ||
                                                "https://placehold.co/300x300?text=Song"
                                            }
                                            onPlay={() => handlePlaySong(song)}
                                        />
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="bg-gray-900/50 border border-dashed border-gray-800 rounded-2xl p-8 text-center">
                                <p className="text-gray-300 font-medium text-sm">
                                    No recently played songs yet
                                </p>
                                <p className="text-gray-500 text-xs mt-1">
                                    Hit play on any track below to start building your listening history.
                                </p>
                            </div>
                        )}
                    </section>

                    {/* Trending Music Section */}
                    <section className="mt-12">
                        <div className="flex items-center justify-between gap-4 mb-6">
                            <div className="flex items-center gap-3">
                                <h2 className="text-xl md:text-2xl font-bold text-white">
                                    Trending Music 🔥
                                </h2>
                                {!trendingLoading && trendingSongs.length > 0 && (
                                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 tabular-nums">
                                        Top {trendingSongs.length}
                                    </span>
                                )}
                            </div>
                        </div>

                        {trendingLoading ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                                {[1, 2, 3, 4].map((skeleton) => (
                                    <div
                                        key={skeleton}
                                        className="bg-gray-900/70 border border-gray-800/80 rounded-2xl p-4 animate-pulse space-y-3"
                                    >
                                        <div className="w-full aspect-square rounded-xl bg-gray-800" />
                                        <div className="h-4 bg-gray-800 rounded w-3/4" />
                                        <div className="h-3 bg-gray-800/70 rounded w-1/2" />
                                    </div>
                                ))}
                            </div>
                        ) : trendingError ? (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-2xl p-5 text-sm flex items-center gap-3">
                                <span>⚠️</span>
                                <p>{trendingError}</p>
                            </div>
                        ) : trendingSongs.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                                {trendingSongs.map((song) => (
                                    <MusicCard
                                        key={song.id}
                                        songId={song.id}
                                        title={song.title}
                                        subtitle={
                                            song.credits
                                                ?.filter((credit) => credit.role === "SINGER")
                                                .map((credit) => credit.personName)
                                                .join(", ") || song.genre || "GaanaSuno"
                                        }
                                        image={
                                            song.coverImageUrl ||
                                            albumCovers.get(song.id) ||
                                            "https://placehold.co/300x300?text=Song"
                                        }
                                        onPlay={() => handlePlayCatalogSong(song)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-10 text-center">
                                <p className="text-gray-400 text-sm">
                                    No published songs available yet.
                                </p>
                            </div>
                        )}
                    </section>

                    {/* Made For You Banner */}
                    <section className="mt-12">
                        <div className="flex items-center gap-3 mb-6">
                            <h2 className="text-xl md:text-2xl font-bold text-white">
                                Made For You 💚
                            </h2>
                        </div>

                        <div className="relative overflow-hidden bg-gradient-to-r from-green-900/70 via-emerald-950/60 to-gray-900 border border-green-500/20 rounded-3xl p-7 md:p-9 shadow-xl shadow-black/20">
                            <div className="absolute -right-10 -bottom-10 text-[130px] opacity-10 pointer-events-none select-none">
                                💚
                            </div>

                            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div>
                                    <span className="inline-block text-xs font-semibold uppercase tracking-wider text-green-400 bg-green-400/10 border border-green-400/20 px-3 py-1 rounded-full mb-3">
                                        Personalized Discovery
                                    </span>
                                    <h3 className="text-2xl md:text-3xl font-bold text-white">
                                        Your Personal Music Journey
                                    </h3>
                                    <p className="text-gray-300 mt-2 text-sm md:text-base max-w-xl">
                                        Your favourite genres, handpicked tracks, and rising artists — seamlessly queued whenever you hit play.
                                    </p>
                                </div>

                                {trendingSongs.length > 0 && (
                                    <button
                                        onClick={() => {
                                            const randomIndex = Math.floor(
                                                Math.random() * trendingSongs.length
                                            );
                                            handlePlayCatalogSong(trendingSongs[randomIndex]);
                                        }}
                                        className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white font-semibold px-6 py-3 rounded-full transition self-start md:self-auto shrink-0"
                                    >
                                        <span>🔀</span>
                                        <span>Surprise Me</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Distributor Promo Banner */}
                    <section className="mt-12 mb-10">
                        <div className="relative overflow-hidden rounded-3xl border border-green-500/25 bg-gradient-to-r from-green-950/80 via-gray-900 to-gray-900/90 p-8 md:p-10 shadow-xl shadow-black/30">
                            <div className="relative z-10 max-w-2xl">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 font-semibold uppercase tracking-wider text-xs mb-3">
                                    <span>For Artists & Labels</span>
                                </div>

                                <h2 className="text-3xl md:text-4xl font-extrabold mt-2 tracking-tight">
                                    Share Your Music With The World 🎤
                                </h2>

                                <p className="text-gray-300 mt-4 text-sm md:text-base leading-relaxed">
                                    Are you an independent artist or music label?
                                    Join GaanaSuno as a distributor and bring your
                                    music directly to listeners everywhere.
                                </p>

                                <Link
                                    to="/distributor/register"
                                    className="inline-flex items-center gap-2 mt-6 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transition-all duration-200"
                                >
                                    <span>Register as a Distributor</span>
                                    <span>→</span>
                                </Link>
                            </div>

                            <div className="absolute -right-8 -bottom-14 text-[180px] opacity-10 pointer-events-none select-none">
                                🎵
                            </div>
                        </div>
                    </section>
                </main>
            </div>

            {/* Find People Modal */}
            {isSearchOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md px-4"
                    onClick={() => setIsSearchOpen(false)}
                >
                    <div
                        className="w-full max-w-xl bg-gray-900/95 border border-white/10 rounded-3xl shadow-2xl p-6 sm:p-7 backdrop-blur-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between pb-4 mb-5 border-b border-gray-800/80">
                            <div>
                                <h2 className="text-xl sm:text-2xl font-bold text-white">
                                    Find People
                                </h2>
                                <p className="text-gray-400 text-xs sm:text-sm mt-1">
                                    Discover listeners, friends, and creators on GaanaSuno.
                                </p>
                            </div>

                            <button
                                onClick={() => setIsSearchOpen(false)}
                                className="w-9 h-9 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white flex items-center justify-center text-xl transition"
                                title="Close"
                            >
                                &times;
                            </button>
                        </div>

                        <UserSearch />
                    </div>
                </div>
            )}
        </div>
    );
}

export default HomePage;