import { useEffect, useState } from "react";
import {
    createPlaylist,
    getMyPlaylists,
    addSongToPlaylist,
} from "../services/playlist.service";

import type { PlaylistResponse } from "../types/playlist.types";

interface AddToPlaylistModalProps {
    songId: number;
    songTitle: string;
    onClose: () => void;
}

function AddToPlaylistModal({
    songId,
    songTitle,
    onClose,
}: AddToPlaylistModalProps) {
    const [playlists, setPlaylists] = useState<PlaylistResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedPlaylistId, setSelectedPlaylistId] = useState<number | "">("");
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [playlistName, setPlaylistName] = useState("");
    const [description, setDescription] = useState("");
    const [message, setMessage] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const loadPlaylists = async () => {
        try {
            setIsLoading(true);
            const data = await getMyPlaylists();
            setPlaylists(data);
        } catch (error) {
            console.error("Failed to load playlists:", error);
            setMessage("Unable to load your playlists.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        void loadPlaylists();
    }, []);

    const handleAddSong = async () => {
        if (!selectedPlaylistId) return;

        try {
            setIsSaving(true);
            setMessage("");

            await addSongToPlaylist(selectedPlaylistId, { songId });

            setMessage("Song added to playlist successfully!");
            await loadPlaylists();
        } catch (error) {
            console.error("Failed to add song:", error);
            setMessage("Unable to add song. It may already exist in this playlist.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleCreatePlaylist = async () => {
        if (!playlistName.trim()) return;

        try {
            setIsSaving(true);
            setMessage("");

            const playlist = await createPlaylist({
                name: playlistName.trim(),
                description: description.trim(),
                isPublic: false,
            });

            await addSongToPlaylist(playlist.playlistId, { songId });

            setMessage("Playlist created and song added successfully!");
            setPlaylistName("");
            setDescription("");
            setShowCreateForm(false);
            await loadPlaylists();
        } catch (error) {
            console.error("Failed to create playlist:", error);
            setMessage("Unable to create playlist or add song.");
        } finally {
            setIsSaving(false);
        }
    };

    const isErrorMessage =
        message.toLowerCase().includes("unable") ||
        message.toLowerCase().includes("failed");

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-md bg-gray-900/95 backdrop-blur-xl border border-gray-800/90 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-black/60 text-white overflow-hidden"
            >
                {/* Ambient Corner Glow */}
                <div className="pointer-events-none absolute -top-24 -right-24 w-48 h-48 bg-green-500/15 rounded-full blur-3xl" />

                {/* Modal Header */}
                <div className="relative z-10 flex items-start justify-between gap-4 pb-5 mb-5 border-b border-gray-800/80">
                    <div>
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-[11px] font-semibold uppercase tracking-wider mb-2">
                            <span>🎧 Library Collection</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                            Add to Playlist
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="w-9 h-9 rounded-full bg-gray-800/80 hover:bg-gray-700 border border-gray-700/70 text-gray-400 hover:text-white flex items-center justify-center text-base transition shrink-0"
                        title="Close"
                    >
                        ✕
                    </button>
                </div>

                {/* Selected Song Pill */}
                <div className="relative z-10 bg-gray-950/80 border border-gray-800/90 rounded-2xl p-3.5 mb-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400/20 to-emerald-500/10 border border-green-500/25 flex items-center justify-center text-lg shrink-0">
                        🎵
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                            Selected Track
                        </p>
                        <p className="text-sm font-bold text-white truncate mt-0.5">
                            {songTitle}
                        </p>
                    </div>
                </div>

                {/* Body */}
                <div className="relative z-10">
                    {isLoading ? (
                        <div className="py-8 flex flex-col items-center justify-center gap-3">
                            <div className="w-7 h-7 border-2 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                            <p className="text-gray-400 text-xs tracking-wide">
                                Loading your playlists...
                            </p>
                        </div>
                    ) : (
                        <>
                            {!showCreateForm && (
                                <div className="space-y-4">
                                    {playlists.length > 0 ? (
                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
                                                    Select Playlist
                                                </label>
                                                <span className="text-xs text-gray-500 tabular-nums">
                                                    {playlists.length} available
                                                </span>
                                            </div>

                                            {/* Quick-Pick Interactive Playlist List */}
                                            <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
                                                {playlists.map((playlist) => {
                                                    const isSelected =
                                                        selectedPlaylistId ===
                                                        playlist.playlistId;

                                                    return (
                                                        <button
                                                            key={playlist.playlistId}
                                                            type="button"
                                                            onClick={() =>
                                                                setSelectedPlaylistId(
                                                                    isSelected
                                                                        ? ""
                                                                        : playlist.playlistId
                                                                )
                                                            }
                                                            className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-all duration-150 ${
                                                                isSelected
                                                                    ? "bg-green-500/15 border-green-400 text-white shadow-md shadow-green-500/10"
                                                                    : "bg-gray-950/70 border-gray-800 hover:border-gray-700 hover:bg-gray-950 text-gray-300"
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-3 min-w-0">
                                                                <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500/25 to-gray-800 border border-white/10 flex items-center justify-center text-base shrink-0">
                                                                    🎶
                                                                </span>
                                                                <div className="min-w-0">
                                                                    <p
                                                                        className={`text-sm font-semibold truncate ${
                                                                            isSelected
                                                                                ? "text-green-400"
                                                                                : "text-white"
                                                                        }`}
                                                                    >
                                                                        {playlist.name}
                                                                    </p>
                                                                    <p className="text-xs text-gray-500 tabular-nums">
                                                                        {playlist.totalSongs}{" "}
                                                                        {playlist.totalSongs === 1
                                                                            ? "song"
                                                                            : "songs"}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <span
                                                                className={`w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 transition ${
                                                                    isSelected
                                                                        ? "bg-green-400 text-gray-950 font-bold"
                                                                        : "border border-gray-700"
                                                                }`}
                                                            >
                                                                {isSelected ? "✓" : ""}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-gray-950/60 border border-dashed border-gray-800 rounded-2xl p-6 text-center">
                                            <p className="text-gray-300 text-sm font-medium">
                                                You don't have any playlists yet
                                            </p>
                                            <p className="text-gray-500 text-xs mt-1">
                                                Create your first playlist below to save this song.
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                                        {playlists.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={handleAddSong}
                                                disabled={!selectedPlaylistId || isSaving}
                                                className="flex-1 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 text-gray-950 font-bold rounded-xl py-3 px-4 text-sm shadow-lg shadow-green-500/15 transition flex items-center justify-center gap-2"
                                            >
                                                {isSaving ? (
                                                    <>
                                                        <span className="w-4 h-4 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                                                        <span>Adding...</span>
                                                    </>
                                                ) : (
                                                    <span>✓ Add Song</span>
                                                )}
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowCreateForm(true);
                                                setMessage("");
                                            }}
                                            className="flex-1 bg-gray-800/80 hover:bg-gray-800 border border-green-500/40 text-green-400 font-semibold rounded-xl py-3 px-4 text-sm transition"
                                        >
                                            + New Playlist
                                        </button>
                                    </div>
                                </div>
                            )}

                            {showCreateForm && (
                                <div className="space-y-4 bg-gray-950/70 border border-gray-800 rounded-2xl p-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-green-400" />
                                            <span>Create New Playlist</span>
                                        </h3>
                                        <span className="text-[11px] text-gray-500 tabular-nums">
                                            {playlistName.length}/100
                                        </span>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                                            Playlist Name <span className="text-green-400">*</span>
                                        </label>
                                        <input
                                            value={playlistName}
                                            onChange={(e) => setPlaylistName(e.target.value)}
                                            placeholder="e.g. Late Night Chill"
                                            maxLength={100}
                                            className="w-full bg-gray-900 border border-gray-800 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 text-white placeholder-gray-500 rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                                            Description{" "}
                                            <span className="text-gray-600 font-normal lowercase">
                                                (optional)
                                            </span>
                                        </label>
                                        <textarea
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            placeholder="Add a short vibe description..."
                                            maxLength={500}
                                            rows={3}
                                            className="w-full bg-gray-900 border border-gray-800 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 text-white placeholder-gray-500 rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
                                        />
                                    </div>

                                    <div className="flex gap-3 pt-1">
                                        <button
                                            type="button"
                                            onClick={handleCreatePlaylist}
                                            disabled={!playlistName.trim() || isSaving}
                                            className="flex-1 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 text-gray-950 font-bold rounded-xl py-2.5 px-4 text-sm transition flex items-center justify-center gap-2"
                                        >
                                            {isSaving ? (
                                                <>
                                                    <span className="w-4 h-4 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                                                    <span>Creating...</span>
                                                </>
                                            ) : (
                                                <span>Create & Add</span>
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setShowCreateForm(false)}
                                            disabled={isSaving}
                                            className="px-4 py-2.5 rounded-xl border border-gray-700 hover:bg-gray-800 text-gray-300 text-sm font-medium transition"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* Status Feedback Banner */}
                    {message && (
                        <div
                            className={`mt-4 rounded-xl px-4 py-3 text-xs sm:text-sm border flex items-start gap-2.5 ${
                                isErrorMessage
                                    ? "bg-red-500/10 border-red-500/30 text-red-400"
                                    : "bg-green-500/10 border-green-500/30 text-green-400"
                            }`}
                        >
                            <span className="leading-none mt-0.5">
                                {isErrorMessage ? "⚠️" : "✅"}
                            </span>
                            <span className="font-medium">{message}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AddToPlaylistModal;