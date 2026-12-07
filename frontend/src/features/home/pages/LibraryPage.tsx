import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyPlaylists } from "../services/playlist.service";
import type { PlaylistResponse } from "../types/playlist.types";

function LibraryPage() {
    const navigate = useNavigate();

    const [playlists, setPlaylists] = useState<PlaylistResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const loadPlaylists = async () => {
            try {
                setError("");
                const data = await getMyPlaylists();
                setPlaylists(data);
            } catch {
                setError("Unable to load your playlists. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };

        loadPlaylists();
    }, []);

    const filteredPlaylists = playlists.filter(
        (playlist) =>
            playlist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (playlist.description || "")
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
    );

    const totalTracksCount = playlists.reduce(
        (sum, playlist) => sum + (playlist.totalSongs || 0),
        0
    );

    const cardGradients = [
        "from-emerald-500/30 via-teal-900/40 to-gray-900",
        "from-green-500/30 via-emerald-900/40 to-gray-900",
        "from-teal-500/30 via-cyan-900/40 to-gray-900",
        "from-lime-500/25 via-emerald-900/40 to-gray-900",
    ];

    return (
        <div className="min-h-screen bg-gray-950 text-white p-6 md:p-10 pb-36 relative overflow-x-hidden">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Back Navigation */}
                <button
                    onClick={() => navigate("/home")}
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-8 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">
                        ←
                    </span>
                    <span>Back to Home</span>
                </button>

                {/* Hero Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-8 border-b border-gray-800/80">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-widest mb-3">
                            <span>📚 Your Collection</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                            My Library
                        </h1>

                        <p className="text-gray-400 mt-2 text-sm sm:text-base">
                            All your curated playlists and personal mixes in one place.
                        </p>
                    </div>

                    {/* Library Quick Stats */}
                    {!isLoading && !error && playlists.length > 0 && (
                        <div className="flex items-center gap-3 self-start lg:self-auto">
                            <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl px-4 py-3">
                                <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                                    Playlists
                                </p>
                                <p className="text-xl font-bold text-green-400 mt-0.5 tabular-nums">
                                    {playlists.length}
                                </p>
                            </div>

                            <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl px-4 py-3">
                                <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                                    Saved Tracks
                                </p>
                                <p className="text-xl font-bold text-white mt-0.5 tabular-nums">
                                    {totalTracksCount}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Loading Skeletons */}
                {isLoading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map((skeleton) => (
                            <div
                                key={skeleton}
                                className="bg-gray-900/70 border border-gray-800/80 rounded-2xl p-5 animate-pulse space-y-4"
                            >
                                <div className="w-full aspect-square rounded-xl bg-gray-800" />
                                <div className="h-5 bg-gray-800 rounded w-2/3" />
                                <div className="h-3.5 bg-gray-800/70 rounded w-full" />
                                <div className="h-3 bg-gray-800/50 rounded w-1/3" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Error Alert */}
                {!isLoading && error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-2xl p-5 flex items-center gap-3">
                        <span className="text-lg leading-none">⚠️</span>
                        <p className="text-sm font-medium">{error}</p>
                    </div>
                )}

                {/* Empty Library State */}
                {!isLoading && !error && playlists.length === 0 && (
                    <div className="bg-gray-900/60 backdrop-blur-md border border-gray-800 rounded-3xl p-12 text-center max-w-xl mx-auto mt-6 shadow-2xl shadow-black/30">
                        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-green-500/20 to-gray-800 border border-white/10 flex items-center justify-center text-4xl mx-auto mb-5">
                            🎵
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">
                            Your library is empty
                        </h2>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            Create a playlist using the <span className="text-green-400 font-semibold">+</span> button in your music player to start organizing your favorite songs.
                        </p>
                        <button
                            onClick={() => navigate("/home")}
                            className="inline-flex items-center gap-2 mt-6 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 font-bold px-6 py-3 rounded-full shadow-lg shadow-green-500/20 transition"
                        >
                            <span>Explore Music</span>
                            <span>→</span>
                        </button>
                    </div>
                )}

                {/* Playlists Grid & Search Bar */}
                {!isLoading && !error && playlists.length > 0 && (
                    <>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                            <div className="flex items-center gap-3">
                                <h2 className="text-xl md:text-2xl font-bold text-white">
                                    Your Playlists
                                </h2>
                                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-900 border border-gray-800 text-gray-400 tabular-nums">
                                    {filteredPlaylists.length}
                                </span>
                            </div>

                            {/* Local Quick Filter */}
                            <div className="relative w-full sm:w-72">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none">
                                    🔍
                                </span>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Filter playlists..."
                                    className="w-full bg-gray-900/90 border border-gray-800 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition"
                                />
                            </div>
                        </div>

                        {filteredPlaylists.length === 0 ? (
                            <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-10 text-center">
                                <p className="text-gray-300 font-semibold">
                                    No playlists match "{searchQuery}"
                                </p>
                                <p className="text-gray-500 text-xs mt-1">
                                    Try a different keyword or clear your search filter.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {filteredPlaylists.map((playlist, index) => {
                                    const gradient =
                                        cardGradients[index % cardGradients.length];

                                    return (
                                        <button
                                            key={playlist.playlistId}
                                            onClick={() =>
                                                navigate(
                                                    `/playlists/${playlist.playlistId}`
                                                )
                                            }
                                            className="text-left bg-gray-900/80 hover:bg-gray-900 backdrop-blur-md border border-gray-800/90 hover:border-green-400/50 rounded-2xl p-5 transition-all duration-200 group shadow-xl shadow-black/20 hover:-translate-y-1 flex flex-col justify-between"
                                        >
                                            <div>
                                                <div
                                                    className={`relative w-full aspect-square rounded-xl bg-gradient-to-br ${gradient} border border-white/10 flex items-center justify-center text-6xl mb-4 overflow-hidden shadow-inner`}
                                                >
                                                    <span className="group-hover:scale-110 transition-transform duration-300 select-none">
                                                        🎧
                                                    </span>

                                                    {/* Hover Play Badge */}
                                                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-end justify-end p-3.5">
                                                        <span className="w-11 h-11 rounded-full bg-green-400 text-gray-950 flex items-center justify-center text-sm font-bold shadow-lg translate-y-2 group-hover:translate-y-0 transition-all duration-200">
                                                            ▶
                                                        </span>
                                                    </div>
                                                </div>

                                                <h3 className="font-bold text-lg text-white truncate group-hover:text-green-400 transition">
                                                    {playlist.name}
                                                </h3>

                                                <p className="text-xs sm:text-sm text-gray-400 mt-1.5 line-clamp-2 min-h-10 leading-relaxed">
                                                    {playlist.description ||
                                                        "Personal playlist collection"}
                                                </p>
                                            </div>

                                            <div className="mt-4 pt-3.5 border-t border-gray-800/80 flex items-center justify-between text-xs">
                                                <span className="inline-flex items-center gap-1.5 text-gray-400 font-medium tabular-nums">
                                                    <span>🎵</span>
                                                    <span>
                                                        {playlist.totalSongs}{" "}
                                                        {playlist.totalSongs === 1
                                                            ? "song"
                                                            : "songs"}
                                                    </span>
                                                </span>

                                                <span className="text-green-400 font-semibold opacity-0 group-hover:opacity-100 transition">
                                                    Open →
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default LibraryPage;