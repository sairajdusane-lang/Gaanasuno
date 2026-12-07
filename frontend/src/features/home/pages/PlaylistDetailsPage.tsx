import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMusicPlayer } from "../context/MusicPlayerContext";
import {
    getPlaylistDetails,
    removeSongFromPlaylist,
    updatePlaylist,
    deletePlaylist,
} from "../services/playlist.service";
import {
    getAllAlbums,
    getAlbumTracks,
} from "../services/album.service";
import type { PlaylistDetailResponse } from "../types/playlist.types";

function PlaylistDetailsPage() {
    const { playlistId } = useParams<{ playlistId: string }>();
    const navigate = useNavigate();
    const { playQueue, currentSong } = useMusicPlayer();

    const [playlist, setPlaylist] = useState<PlaylistDetailResponse | null>(null);
    const [albumCovers, setAlbumCovers] = useState(
        () => new Map<number, string>()
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [removingTrackId, setRemovingTrackId] = useState<number | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [editIsPublic, setEditIsPublic] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const loadPlaylist = async () => {
        if (!playlistId) return;

        try {
            setLoading(true);
            setError("");

            const [data, albums] = await Promise.all([
                getPlaylistDetails(Number(playlistId)),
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
            setPlaylist(data);
        } catch (err) {
            console.error("Failed to load playlist:", err);
            setError("Unable to load this playlist.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPlaylist();
    }, [playlistId]);

    const formatDuration = (seconds: number | null) => {
        if (seconds == null) return "0 min";

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes} min ${remainingSeconds} sec`;
    };

    const playPlaylist = (selectedIndex: number) => {
        if (!playlist || playlist.tracks.length === 0) return;

        const songs = playlist.tracks.map((track) => ({
            songId: track.songId,
            title: track.songTitle,
            subtitle: track.artists?.join(", ") || track.albumTitle || "GaanaSuno",
            image:
                track.coverImageUrl ||
                albumCovers.get(track.songId) ||
                "https://placehold.co/300x300?text=Music",
        }));

        playQueue(songs, selectedIndex);
    };

    const handleRemoveSong = async (playlistTrackId: number) => {
        if (!playlistId) return;

        const confirmed = window.confirm(
            "Remove this song from your playlist?"
        );

        if (!confirmed) return;

        try {
            setRemovingTrackId(playlistTrackId);

            await removeSongFromPlaylist(
                Number(playlistId),
                playlistTrackId
            );

            await loadPlaylist();
        } catch (err) {
            console.error("Failed to remove song:", err);
            alert("Unable to remove this song. Please try again.");
        } finally {
            setRemovingTrackId(null);
        }
    };

    const handleEditPlaylist = async () => {
        if (!playlistId || !editName.trim()) {
            alert("Playlist name is required.");
            return;
        }

        try {
            setIsSaving(true);

            await updatePlaylist(Number(playlistId), {
                name: editName.trim(),
                description: editDescription.trim(),
                isPublic: editIsPublic,
            });

            setIsEditing(false);
            await loadPlaylist();
        } catch (err) {
            console.error("Failed to update playlist:", err);
            alert("Unable to update playlist.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeletePlaylist = async () => {
        if (!playlistId || !playlist) return;

        const confirmed = window.confirm(
            `Are you sure you want to delete "${playlist.name}"? This cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await deletePlaylist(Number(playlistId));
            navigate("/library");
        } catch (err) {
            console.error("Failed to delete playlist:", err);
            alert("Unable to delete playlist.");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm tracking-wide">
                    Loading playlist...
                </p>
            </div>
        );
    }

    if (error || !playlist) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-gray-900/80 backdrop-blur-xl border border-red-500/30 rounded-3xl p-8 text-center shadow-2xl">
                    <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-2xl mx-auto mb-4">
                        🎧
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">
                        Playlist Unavailable
                    </h2>
                    <p className="text-red-400 text-sm mb-6">
                        {error || "Playlist not found."}
                    </p>
                    <button
                        onClick={() => navigate("/library")}
                        className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-green-400 font-semibold px-6 py-3 rounded-xl transition"
                    >
                        <span>← Back to Library</span>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white pb-36 relative overflow-x-hidden">
            {/* Ambient Hero Glow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-gradient-to-b from-emerald-950/50 via-gray-950/85 to-gray-950" />
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-6xl mx-auto px-6 md:px-10 pt-6 md:pt-10 relative z-10">
                {/* Back Navigation */}
                <button
                    onClick={() => navigate("/library")}
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-8 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">
                        ←
                    </span>
                    <span>Back to Library</span>
                </button>

                {/* Hero Playlist Banner */}
                <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl shadow-black/40">
                    <div className="flex flex-col md:flex-row gap-8 items-center md:items-end">
                        {/* Playlist Artwork Tile */}
                        <div className="w-56 h-56 sm:w-64 sm:h-64 shrink-0 rounded-2xl bg-gradient-to-br from-emerald-500/30 via-teal-900/40 to-gray-900 border border-white/15 flex items-center justify-center text-7xl sm:text-8xl shadow-[0_20px_50px_rgba(0,0,0,0.7)] relative overflow-hidden group">
                            <span className="group-hover:scale-110 transition-transform duration-300 select-none">
                                🎧
                            </span>
                        </div>

                        {/* Playlist Info & Actions */}
                        <div className="flex-1 min-w-0 text-center md:text-left">
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mb-3">
                                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-widest">
                                    <span>🎶 Playlist</span>
                                </span>

                                <span
                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                                        playlist.isPublic
                                            ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
                                            : "bg-gray-800/80 text-gray-300 border-gray-700"
                                    }`}
                                >
                                    <span>{playlist.isPublic ? "🌐 Public" : "🔒 Private"}</span>
                                </span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                                {playlist.name}
                            </h1>

                            {playlist.description && (
                                <p className="text-gray-300/90 mt-3 max-w-2xl text-sm md:text-base leading-relaxed">
                                    {playlist.description}
                                </p>
                            )}

                            {/* Metadata Pills */}
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mt-5 text-xs sm:text-sm">
                                <span className="px-3.5 py-1.5 rounded-full bg-gray-950/80 border border-gray-800 text-gray-300 tabular-nums">
                                    🎵 {playlist.totalSongs}{" "}
                                    {playlist.totalSongs === 1 ? "song" : "songs"}
                                </span>

                                <span className="px-3.5 py-1.5 rounded-full bg-gray-950/80 border border-gray-800 text-gray-300 tabular-nums">
                                    ⏱ {formatDuration(playlist.totalDurationSeconds)}
                                </span>
                            </div>

                            {/* Primary & Secondary Action Controls */}
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-7">
                                {playlist.tracks.length > 0 && (
                                    <button
                                        onClick={() => playPlaylist(0)}
                                        className="inline-flex items-center gap-2.5 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 font-bold px-8 py-3.5 rounded-full shadow-lg shadow-green-500/20 hover:shadow-green-500/30 hover:scale-105 transition-all duration-200 text-sm"
                                    >
                                        <span>▶</span>
                                        <span>Play All</span>
                                    </button>
                                )}

                                <button
                                    onClick={() => {
                                        setEditName(playlist.name);
                                        setEditDescription(playlist.description || "");
                                        setEditIsPublic(playlist.isPublic);
                                        setIsEditing(true);
                                    }}
                                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gray-800/80 hover:bg-gray-800 border border-gray-700 hover:border-green-400/50 text-white hover:text-green-400 text-sm font-semibold transition"
                                >
                                    <span>✏️</span>
                                    <span>Edit Playlist</span>
                                </button>

                                <button
                                    onClick={handleDeletePlaylist}
                                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-semibold transition"
                                >
                                    <span>🗑</span>
                                    <span>Delete</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Inline Edit Playlist Panel */}
                    {isEditing && (
                        <div className="mt-8 pt-8 border-t border-white/10">
                            <div className="max-w-2xl bg-gray-950/90 border border-gray-800 rounded-2xl p-6 shadow-inner">
                                <div className="flex items-center justify-between mb-5">
                                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-green-400" />
                                        <span>Edit Playlist Details</span>
                                    </h2>

                                    <button
                                        onClick={() => setIsEditing(false)}
                                        disabled={isSaving}
                                        className="text-gray-500 hover:text-white text-sm px-2 py-1"
                                    >
                                        ✕
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                            Playlist Name <span className="text-green-400">*</span>
                                        </label>
                                        <input
                                            value={editName}
                                            onChange={(e) => setEditName(e.target.value)}
                                            maxLength={100}
                                            className="w-full bg-gray-900 border border-gray-800 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition"
                                            placeholder="Playlist name"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                            Description
                                        </label>
                                        <textarea
                                            value={editDescription}
                                            onChange={(e) => setEditDescription(e.target.value)}
                                            rows={3}
                                            className="w-full bg-gray-900 border border-gray-800 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition"
                                            placeholder="Describe your playlist"
                                        />
                                    </div>

                                    <label className="flex items-center gap-3 bg-gray-900/70 border border-gray-800 rounded-xl px-4 py-3 text-sm text-gray-300 cursor-pointer hover:border-gray-700 transition">
                                        <input
                                            type="checkbox"
                                            checked={editIsPublic}
                                            onChange={(e) => setEditIsPublic(e.target.checked)}
                                            className="accent-green-400 w-4 h-4 rounded"
                                        />
                                        <div>
                                            <p className="font-medium text-white">
                                                Make this playlist public
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                Allow other GaanaSuno listeners to discover and view this playlist.
                                            </p>
                                        </div>
                                    </label>

                                    <div className="flex flex-wrap gap-3 pt-2">
                                        <button
                                            onClick={handleEditPlaylist}
                                            disabled={isSaving || !editName.trim()}
                                            className="bg-green-400 hover:bg-green-300 disabled:opacity-50 text-gray-950 text-sm font-bold px-6 py-2.5 rounded-full shadow-lg shadow-green-500/10 transition"
                                        >
                                            {isSaving ? "Saving..." : "Save Changes"}
                                        </button>

                                        <button
                                            onClick={() => setIsEditing(false)}
                                            disabled={isSaving}
                                            className="px-6 py-2.5 rounded-full border border-gray-700 hover:bg-gray-800 text-sm font-medium text-gray-300 transition"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Tracklist Section */}
                <div className="mt-10 bg-gray-900/70 backdrop-blur-md border border-gray-800/90 rounded-3xl p-5 sm:p-7 shadow-xl shadow-black/20">
                    <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-800/80 px-2">
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl md:text-2xl font-bold text-white">
                                Tracks
                            </h2>
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-800 text-gray-400 tabular-nums">
                                {playlist.tracks.length}
                            </span>
                        </div>
                        <span className="text-xs uppercase tracking-wider text-gray-500 font-semibold hidden sm:inline">
                            Duration
                        </span>
                    </div>

                    {playlist.tracks.length === 0 ? (
                        <div className="py-12 text-center">
                            <div className="w-14 h-14 rounded-2xl bg-gray-800/80 border border-gray-700/50 flex items-center justify-center text-2xl mx-auto mb-3">
                                🎵
                            </div>
                            <p className="text-gray-200 font-semibold">
                                This playlist is empty
                            </p>
                            <p className="text-gray-500 text-sm mt-1">
                                Add songs using the <span className="text-green-400 font-semibold">+</span> button in your music player.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-1.5">
                            {playlist.tracks.map((track, index) => {
                                const isCurrentTrack =
                                    currentSong?.songId === track.songId;

                                return (
                                    <div
                                        key={track.playlistTrackId}
                                        className={`flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-3 rounded-2xl transition-all duration-150 group ${
                                            isCurrentTrack
                                                ? "bg-green-500/10 border border-green-500/30"
                                                : "hover:bg-white/5 border border-transparent"
                                        }`}
                                    >
                                        <button
                                            onClick={() => playPlaylist(index)}
                                            className="flex items-center gap-3.5 sm:gap-4 flex-1 min-w-0 text-left"
                                        >
                                            {/* Track Index / Play Indicator */}
                                            <div className="w-6 text-center shrink-0">
                                                <span
                                                    className={`text-sm font-semibold tabular-nums ${
                                                        isCurrentTrack
                                                            ? "text-green-400"
                                                            : "text-gray-500 group-hover:hidden"
                                                    }`}
                                                >
                                                    {index + 1}
                                                </span>
                                                {!isCurrentTrack && (
                                                    <span className="text-green-400 text-sm hidden group-hover:inline">
                                                        ▶
                                                    </span>
                                                )}
                                            </div>

                                            {/* Cover Thumbnail */}
                                            <img
                                                src={
                                                    track.coverImageUrl ||
                                                    albumCovers.get(track.songId) ||
                                                    "https://placehold.co/60x60?text=Music"
                                                }
                                                alt={track.songTitle}
                                                className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10 shadow"
                                            />

                                            {/* Song & Artist Info */}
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
                                                <p className="text-xs sm:text-sm text-gray-400 truncate mt-0.5">
                                                    {track.artists?.join(", ") ||
                                                        track.albumTitle ||
                                                        "Unknown artist"}
                                                </p>
                                            </div>

                                            {/* Duration */}
                                            <span className="text-gray-400 text-xs sm:text-sm hidden sm:block tabular-nums shrink-0">
                                                {track.durationSeconds != null
                                                    ? `${Math.floor(track.durationSeconds / 60)}:${String(
                                                          track.durationSeconds % 60
                                                      ).padStart(2, "0")}`
                                                    : ""}
                                            </span>

                                            {/* Play Badge */}
                                            <span
                                                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 transition ${
                                                    isCurrentTrack
                                                        ? "bg-green-400 text-gray-950 font-bold"
                                                        : "bg-gray-800/80 text-green-400 opacity-0 group-hover:opacity-100"
                                                }`}
                                            >
                                                ▶
                                            </span>
                                        </button>

                                        {/* Remove Track Button */}
                                        <button
                                            onClick={() =>
                                                handleRemoveSong(track.playlistTrackId)
                                            }
                                            disabled={
                                                removingTrackId === track.playlistTrackId
                                            }
                                            title="Remove from playlist"
                                            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-50 transition shrink-0"
                                        >
                                            {removingTrackId === track.playlistTrackId
                                                ? "..."
                                                : "✕"}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default PlaylistDetailsPage;