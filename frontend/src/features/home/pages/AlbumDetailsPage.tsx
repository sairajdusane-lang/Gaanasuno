import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    getAlbumById,
    getAlbumTracks,
    type Album,
    type AlbumTrack,
} from "../services/album.service";
import { useMusicPlayer } from "../context/MusicPlayerContext";

function AlbumDetailsPage() {
    const { albumId } = useParams<{ albumId: string }>();
    const navigate = useNavigate();
    const { playQueue, currentSong } = useMusicPlayer();

    const [album, setAlbum] = useState<Album | null>(null);
    const [tracks, setTracks] = useState<AlbumTrack[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadAlbum = async () => {
            if (!albumId) return;

            try {
                setLoading(true);
                const id = Number(albumId);

                const [albumData, trackData] = await Promise.all([
                    getAlbumById(id),
                    getAlbumTracks(id),
                ]);

                setAlbum(albumData);
                setTracks(trackData);
            } catch (err) {
                console.error("Failed to load album:", err);
                setError("Unable to load this album.");
            } finally {
                setLoading(false);
            }
        };

        loadAlbum();
    }, [albumId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm tracking-wide">
                    Loading album...
                </p>
            </div>
        );
    }

    if (error || !album) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-gray-900/80 backdrop-blur-xl border border-red-500/30 rounded-3xl p-8 text-center shadow-2xl">
                    <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-2xl mx-auto mb-4">
                        💿
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">
                        Album Unavailable
                    </h2>
                    <p className="text-red-400 text-sm mb-6">
                        {error || "Album not found."}
                    </p>
                    <button
                        onClick={() => navigate("/home")}
                        className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-green-400 font-semibold px-6 py-3 rounded-xl transition"
                    >
                        <span>← Back to Home</span>
                    </button>
                </div>
            </div>
        );
    }

    const playAlbumTrack = (selectedTrack: AlbumTrack) => {
        const albumQueue = tracks.map((track) => ({
            songId: track.songId,
            title: track.songTitle,
            subtitle: album.title,
            image:
                album.coverImageUrl ||
                "https://placehold.co/300x300?text=Album",
        }));

        const selectedIndex = tracks.findIndex(
            (track) => track.id === selectedTrack.id
        );

        playQueue(albumQueue, selectedIndex);
    };

    const formatDuration = (seconds?: number | null) => {
        if (!seconds) return "--:--";
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
    };

    const totalDurationSeconds = tracks.reduce(
        (acc, t) => acc + (t.durationSeconds || 0),
        0
    );

    const formatTotalDuration = (seconds: number) => {
        if (seconds <= 0) return null;
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        if (hrs > 0) return `${hrs} hr ${mins} min`;
        return `${mins} min`;
    };

    const totalDurationLabel = formatTotalDuration(totalDurationSeconds);

    return (
        <div className="min-h-screen bg-gray-950 text-white pb-36 relative overflow-x-hidden">
            {/* Ambient Hero Glow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-gradient-to-b from-emerald-950/50 via-gray-950/80 to-gray-950" />
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-6xl mx-auto px-6 md:px-10 pt-6 md:pt-10 relative z-10">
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

                {/* Hero Album Banner */}
                <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl shadow-black/40">
                    <div className="flex flex-col md:flex-row gap-8 items-center md:items-end">
                        {/* Cover Artwork */}
                        <div className="relative shrink-0 group">
                            <img
                                src={
                                    album.coverImageUrl ||
                                    "https://placehold.co/300x300?text=Album"
                                }
                                alt={album.title}
                                className="w-56 h-56 sm:w-64 sm:h-64 rounded-2xl object-cover shadow-[0_20px_50px_rgba(0,0,0,0.7)] border border-white/10 group-hover:scale-[1.02] transition duration-300"
                            />
                        </div>

                        {/* Album Info */}
                        <div className="flex-1 min-w-0 text-center md:text-left">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-widest mb-3">
                                <span>💿 Album</span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                                {album.title}
                            </h1>

                            {album.description && (
                                <p className="text-gray-300/90 mt-4 max-w-2xl text-sm md:text-base leading-relaxed">
                                    {album.description}
                                </p>
                            )}

                            {/* Metadata Badges */}
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mt-5 text-xs sm:text-sm">
                                {album.releaseDate && (
                                    <span className="px-3 py-1 rounded-full bg-gray-950/80 border border-gray-800 text-gray-300">
                                        📅 {album.releaseDate}
                                    </span>
                                )}
                                {album.genre && (
                                    <span className="px-3 py-1 rounded-full bg-gray-950/80 border border-gray-800 text-gray-300">
                                        🎸 {album.genre.replaceAll("_", " ")}
                                    </span>
                                )}
                                {album.language && (
                                    <span className="px-3 py-1 rounded-full bg-gray-950/80 border border-gray-800 text-gray-300">
                                        🌐 {album.language.replaceAll("_", " ")}
                                    </span>
                                )}
                                <span className="px-3 py-1 rounded-full bg-gray-950/80 border border-gray-800 text-gray-300 tabular-nums">
                                    🎵 {tracks.length}{" "}
                                    {tracks.length === 1 ? "track" : "tracks"}
                                    {totalDurationLabel
                                        ? ` • ${totalDurationLabel}`
                                        : ""}
                                </span>
                            </div>

                            {/* Primary Play CTA */}
                            {tracks.length > 0 && (
                                <div className="mt-7 flex flex-wrap items-center justify-center md:justify-start gap-4">
                                    <button
                                        onClick={() => playAlbumTrack(tracks[0])}
                                        className="inline-flex items-center gap-2.5 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 font-bold px-8 py-3.5 rounded-full shadow-lg shadow-green-500/20 hover:shadow-green-500/30 hover:scale-105 transition-all duration-200"
                                    >
                                        <span>▶</span>
                                        <span>Play Album</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Tracklist Section */}
                <div className="mt-10 bg-gray-900/70 backdrop-blur-md border border-gray-800/90 rounded-3xl p-5 sm:p-7 shadow-xl shadow-black/20">
                    <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-800/80 px-2">
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl font-bold text-white">
                                Tracklist
                            </h2>
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-800 text-gray-400 tabular-nums">
                                {tracks.length}
                            </span>
                        </div>
                        <span className="text-xs uppercase tracking-wider text-gray-500 font-semibold hidden sm:inline">
                            Duration
                        </span>
                    </div>

                    {tracks.length === 0 ? (
                        <div className="py-10 text-center text-gray-500 text-sm">
                            No tracks available in this album yet.
                        </div>
                    ) : (
                        <div className="space-y-1.5">
                            {tracks.map((track) => {
                                const isCurrentTrack =
                                    currentSong?.songId === track.songId;

                                return (
                                    <button
                                        key={track.id}
                                        onClick={() => playAlbumTrack(track)}
                                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-left transition-all duration-150 group ${
                                            isCurrentTrack
                                                ? "bg-green-500/10 border border-green-500/30"
                                                : "hover:bg-white/5 border border-transparent"
                                        }`}
                                    >
                                        {/* Track Number / Play Icon */}
                                        <div className="w-7 text-center shrink-0">
                                            <span
                                                className={`text-sm font-semibold tabular-nums ${
                                                    isCurrentTrack
                                                        ? "text-green-400"
                                                        : "text-gray-500 group-hover:hidden"
                                                }`}
                                            >
                                                {track.trackNumber}
                                            </span>
                                            {!isCurrentTrack && (
                                                <span className="text-green-400 text-sm hidden group-hover:inline">
                                                    ▶
                                                </span>
                                            )}
                                        </div>

                                        {/* Song Title */}
                                        <div className="flex-1 min-w-0">
                                            <p
                                                className={`font-semibold text-sm sm:text-base truncate transition ${
                                                    isCurrentTrack
                                                        ? "text-green-400"
                                                        : "text-white group-hover:text-green-400"
                                                }`}
                                            >
                                                {track.songTitle}
                                            </p>
                                            <p className="text-xs text-gray-500 truncate mt-0.5">
                                                {album.title}
                                            </p>
                                        </div>

                                        {/* Duration & Action */}
                                        <div className="flex items-center gap-4 shrink-0">
                                            <span className="text-gray-400 text-xs sm:text-sm tabular-nums">
                                                {formatDuration(
                                                    track.durationSeconds
                                                )}
                                            </span>

                                            <span
                                                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition ${
                                                    isCurrentTrack
                                                        ? "bg-green-400 text-gray-950 font-bold"
                                                        : "bg-gray-800/80 text-green-400 opacity-0 group-hover:opacity-100"
                                                }`}
                                            >
                                                ▶
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AlbumDetailsPage;