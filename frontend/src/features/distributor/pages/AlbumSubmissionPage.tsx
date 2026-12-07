import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
    submitAlbum,
    uploadTrackAudio,
} from "../services/album-submission.service";
import { uploadArtwork } from "../services/artwork.service";
import type {
    AlbumSubmissionRequest,
    AlbumSubmissionResponse,
} from "../types/album-submission.types";

function AlbumSubmissionPage() {
    const navigate = useNavigate();

    const [album, setAlbum] = useState({
        title: "",
        description: "",
        coverImageUrl: "",
        releaseDate: "",
        language: "",
        genre: "",
    });

    const [tracks, setTracks] = useState([
        {
            title: "",
            trackNumber: 1,
            durationSeconds: undefined as number | undefined,
            isrc: "",
            coverImageUrl: "",
            audioFile: null as File | null,
            artistCredits: [
                {
                    artistName: "",
                    role: "SINGER" as const,
                },
            ],
        },
    ]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [createdSubmission, setCreatedSubmission] =
        useState<AlbumSubmissionResponse | null>(null);
    const [uploadedTrackIds, setUploadedTrackIds] = useState<number[]>([]);
    const [albumArtworkUploading, setAlbumArtworkUploading] = useState(false);
    const [trackArtworkUploading, setTrackArtworkUploading] = useState<number | null>(null);

    const inputClass =
        "w-full bg-gray-950/90 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20 transition";

    const updateAlbum = (field: string, value: string) => {
        setAlbum((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const updateTrack = (
        index: number,
        field: string,
        value: string
    ) => {
        setTracks((previous) =>
            previous.map((track, i) =>
                i === index
                    ? {
                          ...track,
                          [field]:
                              field === "trackNumber" ||
                              field === "durationSeconds"
                                  ? value === "" ? undefined : Number(value)
                                  : value,
                      }
                    : track
            )
        );
    };

    const updateArtistCredit = (
        trackIndex: number,
        creditIndex: number,
        field: "artistName" | "role",
        value: string
    ) => {
        setTracks((previous) =>
            previous.map((track, index) =>
                index === trackIndex
                    ? {
                        ...track,
                        artistCredits: track.artistCredits.map((credit, i) =>
                            i === creditIndex
                                ? { ...credit, [field]: value }
                                : credit
                        ),
                    }
                    : track
            )
        );
    };

    const addArtistCredit = (trackIndex: number) => {
        setTracks((previous) =>
            previous.map((track, index) =>
                index === trackIndex
                    ? {
                        ...track,
                        artistCredits: [
                            ...track.artistCredits,
                            { artistName: "", role: "SINGER" as const },
                        ],
                    }
                    : track
            )
        );
    };

    const removeArtistCredit = (
        trackIndex: number,
        creditIndex: number
    ) => {
        setTracks((previous) =>
            previous.map((track, index) =>
                index === trackIndex
                    ? {
                        ...track,
                        artistCredits: track.artistCredits.filter(
                            (_, i) => i !== creditIndex
                        ),
                    }
                    : track
            )
        );
    };

    const addTrack = () =>
        setTracks((previous) => [
            ...previous,
            {
                title: "",
                trackNumber: previous.length + 1,
                durationSeconds: undefined,
                isrc: "",
                coverImageUrl: "",
                audioFile: null as File | null,
                artistCredits: [
                    {
                        artistName: "",
                        role: "SINGER" as const,
                    },
                ],
            },
        ]);

    const removeTrack = (index: number) => {
        setTracks((previous) =>
            previous
                .filter((_, i) => i !== index)
                .map((track, i) => ({
                    ...track,
                    trackNumber: i + 1,
                }))
        );
    };

    const handleAlbumArtworkUpload = async (file?: File) => {
        if (!file) return;

        try {
            setAlbumArtworkUploading(true);
            setError("");

            const response = await uploadArtwork(file);

            setAlbum((previous) => ({
                ...previous,
                coverImageUrl: response.artworkUrl,
            }));
        } catch (err: any) {
            setError(
                err.response?.data?.message || "Album artwork upload failed."
            );
        } finally {
            setAlbumArtworkUploading(false);
        }
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);
        setError("");

        try {
            // Validate MP3 selection before creating the submission.
            for (const track of tracks) {
                if (!track.audioFile) {
                    throw new Error(
                        `Please select an MP3 file for track ${track.trackNumber}.`
                    );
                }

                if (!track.audioFile.name.toLowerCase().endsWith(".mp3")) {
                    throw new Error(
                        `Track ${track.trackNumber} must have an MP3 file.`
                    );
                }

                if (track.audioFile.size > 50 * 1024 * 1024) {
                    throw new Error(
                        `MP3 for track ${track.trackNumber} exceeds 50 MB.`
                    );
                }
            }

            // Create the album submission only once.
            let submission = createdSubmission;

            if (!submission) {
                const request: AlbumSubmissionRequest = {
                    album: {
                        title: album.title,
                        description: album.description || undefined,
                        coverImageUrl: album.coverImageUrl || undefined,
                        releaseDate: album.releaseDate || undefined,
                        language: album.language || undefined,
                        genre: album.genre || undefined,
                    },
                    tracks: tracks.map((track) => ({
                        title: track.title,
                        trackNumber: track.trackNumber,
                        durationSeconds: track.durationSeconds,
                        isrc: track.isrc || undefined,
                        coverImageUrl: track.coverImageUrl || album.coverImageUrl || undefined,
                        artistCredits: track.artistCredits,
                    })),
                };

                submission = await submitAlbum(request);
                setCreatedSubmission(submission);
            }

            // Upload each MP3 against its saved backend track ID.
            for (const savedTrack of submission.tracks) {
                if (uploadedTrackIds.includes(savedTrack.trackId)) {
                    continue;
                }

                const formTrack = tracks.find(
                    (track) => track.trackNumber === savedTrack.trackNumber
                );

                if (!formTrack?.audioFile) {
                    throw new Error(
                        `MP3 file missing for track ${savedTrack.title}.`
                    );
                }

                await uploadTrackAudio(
                    submission.submissionId,
                    savedTrack.trackId,
                    formTrack.audioFile
                );

                setUploadedTrackIds((previous) => [
                    ...previous,
                    savedTrack.trackId,
                ]);
            }

            navigate("/distributor/albums");

        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Album submission failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const readyTracksCount = tracks.filter((t) => Boolean(t.audioFile)).length;

    return (
        <div className="h-screen overflow-y-auto bg-gray-950 text-white p-6 md:p-10 !pb-48 relative">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-5xl mx-auto relative z-10">
                {/* Back Button */}
                <button
                    type="button"
                    onClick={() => navigate("/distributor/dashboard")}
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-6 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">
                        ←
                    </span>
                    <span>Back to Dashboard</span>
                </button>

                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 mb-8 border-b border-gray-800/80">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            <span>💿 Release Studio</span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                            Submit New Album
                        </h1>
                        <p className="text-gray-400 mt-2 text-sm md:text-base">
                            Upload cover artwork, enter metadata, and attach master MP3 tracks for catalog review.
                        </p>
                    </div>

                    {/* Live Submission Summary Pill */}
                    <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl px-4 py-3 flex items-center gap-4 self-start md:self-auto">
                        <div>
                            <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                                Tracks Ready
                            </p>
                            <p className="text-lg font-bold text-white mt-0.5 tabular-nums">
                                <span className="text-green-400">{readyTracksCount}</span> / {tracks.length}
                            </p>
                        </div>
                        <div className="h-8 w-px bg-gray-800" />
                        <div>
                            <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                                Artwork
                            </p>
                            <p className="text-sm font-semibold mt-0.5">
                                {album.coverImageUrl ? (
                                    <span className="text-green-400">✓ Uploaded</span>
                                ) : (
                                    <span className="text-gray-400">Optional</span>
                                )}
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Album Details Card */}
                    <section className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 md:p-8 shadow-xl shadow-black/20">
                        <div className="flex items-center gap-2.5 mb-6">
                            <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
                            <h2 className="text-xl font-bold text-white">
                                Album Details
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                            {/* Artwork Upload Box (Left) */}
                            <div className="lg:col-span-4 space-y-3">
                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Album Cover Artwork
                                </label>

                                <label className="block relative group cursor-pointer">
                                    {album.coverImageUrl ? (
                                        <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                                            <img
                                                src={album.coverImageUrl}
                                                alt="Album artwork preview"
                                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                            />
                                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-center p-4">
                                                <span className="text-sm font-semibold text-white">
                                                    Replace Cover Art
                                                </span>
                                                <span className="text-xs text-gray-300 mt-1">
                                                    JPG, PNG, or WEBP
                                                </span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="aspect-square w-full rounded-2xl bg-gray-950/90 border-2 border-dashed border-gray-800 group-hover:border-green-400/60 transition flex flex-col items-center justify-center p-6 text-center">
                                            <div className="w-12 h-12 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition">
                                                🖼️
                                            </div>
                                            <p className="text-sm font-semibold text-gray-200 group-hover:text-green-400 transition">
                                                {albumArtworkUploading
                                                    ? "Uploading artwork..."
                                                    : "Click to upload cover"}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Square JPG, PNG, or WEBP
                                            </p>
                                        </div>
                                    )}

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        disabled={albumArtworkUploading}
                                        onChange={(event) =>
                                            handleAlbumArtworkUpload(event.target.files?.[0])
                                        }
                                    />
                                </label>

                                {albumArtworkUploading && (
                                    <div className="flex items-center gap-2 text-xs text-green-400">
                                        <span className="w-3.5 h-3.5 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
                                        <span>Uploading artwork to server...</span>
                                    </div>
                                )}
                            </div>

                            {/* Metadata Inputs (Right) */}
                            <div className="lg:col-span-8 space-y-5">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                        Album Title <span className="text-green-400">*</span>
                                    </label>
                                    <input
                                        className={inputClass}
                                        type="text"
                                        placeholder="e.g. Midnight Melodies"
                                        required
                                        value={album.title}
                                        onChange={(e) =>
                                            updateAlbum("title", e.target.value)
                                        }
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                        Description
                                    </label>
                                    <input
                                        className={inputClass}
                                        type="text"
                                        placeholder="Short story or notes behind this release..."
                                        value={album.description}
                                        onChange={(e) =>
                                            updateAlbum("description", e.target.value)
                                        }
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                            Release Date
                                        </label>
                                        <input
                                            className={inputClass}
                                            type="date"
                                            value={album.releaseDate}
                                            onChange={(e) =>
                                                updateAlbum("releaseDate", e.target.value)
                                            }
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                            Music Language
                                        </label>
                                        <select
                                            className={inputClass}
                                            value={album.language}
                                            onChange={(e) =>
                                                updateAlbum("language", e.target.value)
                                            }
                                        >
                                            <option value="">Select Language</option>
                                            {[
                                                "ENGLISH",
                                                "HINDI",
                                                "MARATHI",
                                                "PUNJABI",
                                                "TAMIL",
                                                "TELUGU",
                                                "KANNADA",
                                                "MALAYALAM",
                                                "BENGALI",
                                                "GUJARATI",
                                                "URDU",
                                            ].map((language) => (
                                                <option key={language} value={language}>
                                                    {language.replaceAll("_", " ")}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                            Music Genre
                                        </label>
                                        <select
                                            className={inputClass}
                                            value={album.genre}
                                            onChange={(e) =>
                                                updateAlbum("genre", e.target.value)
                                            }
                                        >
                                            <option value="">Select Genre</option>
                                            {[
                                                "CLASSICAL",
                                                "ROCK",
                                                "POP",
                                                "JAZZ",
                                                "INDIE",
                                                "HIP_HOP",
                                                "BOLLYWOOD",
                                                "ELECTRONIC",
                                                "DEVOTIONAL",
                                                "FOLK",
                                            ].map((genre) => (
                                                <option key={genre} value={genre}>
                                                    {genre.replaceAll("_", " ")}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Tracklist Section */}
                    <section className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 md:p-8 shadow-xl shadow-black/20 space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-800/80">
                            <div>
                                <div className="flex items-center gap-2.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                                    <h2 className="text-xl font-bold text-white">
                                        Tracklist
                                    </h2>
                                </div>
                                <p className="text-xs text-gray-400 mt-1">
                                    Add MP3 files (max 50 MB each) and credit all singers, composers, and producers.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={addTrack}
                                className="inline-flex items-center gap-2 bg-green-400 hover:bg-green-300 text-gray-950 px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-green-500/10 transition"
                            >
                                <span>+ Add Track</span>
                            </button>
                        </div>

                        <div className="space-y-6">
                            {tracks.map((track, index) => (
                                <div
                                    key={index}
                                    className="bg-gray-950/80 border border-gray-800 hover:border-gray-700 rounded-2xl p-5 md:p-6 space-y-5 transition"
                                >
                                    {/* Track Card Header */}
                                    <div className="flex items-center justify-between gap-4 pb-3 border-b border-gray-800/80">
                                        <div className="flex items-center gap-3">
                                            <span className="w-8 h-8 rounded-lg bg-gray-900 border border-gray-800 text-green-400 font-bold text-sm flex items-center justify-center tabular-nums">
                                                {index + 1}
                                            </span>
                                            <div>
                                                <h3 className="font-bold text-base text-white">
                                                    {track.title.trim() || `Track ${index + 1}`}
                                                </h3>
                                                <p className="text-xs text-gray-500">
                                                    {track.audioFile
                                                        ? `MP3 attached (${(track.audioFile.size / (1024 * 1024)).toFixed(2)} MB)`
                                                        : "Awaiting MP3 master file"}
                                                </p>
                                            </div>
                                        </div>

                                        {tracks.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeTrack(index)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-xs font-semibold transition"
                                            >
                                                <span>✕ Remove</span>
                                            </button>
                                        )}
                                    </div>

                                    {/* Track Title & Audio File */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                                Track Title <span className="text-green-400">*</span>
                                            </label>
                                            <input
                                                className={inputClass}
                                                placeholder="Enter song title"
                                                required
                                                value={track.title}
                                                onChange={(e) =>
                                                    updateTrack(index, "title", e.target.value)
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                                Track MP3 File <span className="text-green-400">*</span>
                                            </label>

                                            <label
                                                className={`flex items-center justify-between gap-3 w-full bg-gray-950/90 border ${
                                                    track.audioFile
                                                        ? "border-green-500/40 bg-green-500/5"
                                                        : "border-gray-800 hover:border-gray-700"
                                                } rounded-xl px-4 py-3 text-sm cursor-pointer transition`}
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <span className="text-base shrink-0">
                                                        {track.audioFile ? "🎵" : "📁"}
                                                    </span>
                                                    <span
                                                        className={`truncate ${
                                                            track.audioFile
                                                                ? "text-green-400 font-medium"
                                                                : "text-gray-400"
                                                        }`}
                                                    >
                                                        {track.audioFile
                                                            ? track.audioFile.name
                                                            : "Choose .mp3 audio file..."}
                                                    </span>
                                                </div>

                                                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-gray-800 text-gray-300 shrink-0">
                                                    Browse
                                                </span>

                                                <input
                                                    type="file"
                                                    accept=".mp3,audio/mpeg"
                                                    className="hidden"
                                                    required
                                                    disabled={loading}
                                                    onChange={(event) => {
                                                        const file = event.target.files?.[0] || null;

                                                        setTracks((previous) =>
                                                            previous.map((item, i) =>
                                                                i === index
                                                                    ? { ...item, audioFile: file }
                                                                    : item
                                                            )
                                                        );
                                                    }}
                                                />
                                            </label>
                                        </div>
                                    </div>

                                    {/* Track Technical Details */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                                Track Number
                                            </label>
                                            <input
                                                className={inputClass}
                                                type="number"
                                                min="1"
                                                placeholder="1"
                                                required
                                                value={track.trackNumber}
                                                onChange={(e) =>
                                                    updateTrack(index, "trackNumber", e.target.value)
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                                Duration (Seconds)
                                            </label>
                                            <input
                                                className={inputClass}
                                                type="number"
                                                min="1"
                                                placeholder="e.g. 215"
                                                value={track.durationSeconds ?? ""}
                                                onChange={(e) =>
                                                    updateTrack(index, "durationSeconds", e.target.value)
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                                ISRC Code (Optional)
                                            </label>
                                            <input
                                                className={inputClass}
                                                placeholder="e.g. IN-A12-26-00001"
                                                value={track.isrc}
                                                onChange={(e) =>
                                                    updateTrack(index, "isrc", e.target.value)
                                                }
                                            />
                                        </div>
                                    </div>

                                    {/* Artist Credits */}
                                    <div className="pt-4 border-t border-gray-800/80">
                                        <div className="flex items-center justify-between mb-3">
                                            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                                                Artist Credits
                                            </h4>

                                            <button
                                                type="button"
                                                onClick={() => addArtistCredit(index)}
                                                className="inline-flex items-center gap-1 text-xs font-semibold text-green-400 hover:text-green-300 transition"
                                            >
                                                <span>+ Add Another Artist</span>
                                            </button>
                                        </div>

                                        <div className="space-y-3">
                                            {track.artistCredits.map((credit, creditIndex) => (
                                                <div
                                                    key={creditIndex}
                                                    className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-gray-900/60 border border-gray-800/80 rounded-xl p-3"
                                                >
                                                    <div className="sm:col-span-6">
                                                        <input
                                                            type="text"
                                                            placeholder="Artist / Contributor name"
                                                            className={inputClass}
                                                            value={credit.artistName}
                                                            onChange={(event) =>
                                                                updateArtistCredit(
                                                                    index,
                                                                    creditIndex,
                                                                    "artistName",
                                                                    event.target.value
                                                                )
                                                            }
                                                            required
                                                        />
                                                    </div>

                                                    <div
                                                        className={
                                                            track.artistCredits.length > 1
                                                                ? "sm:col-span-4"
                                                                : "sm:col-span-6"
                                                        }
                                                    >
                                                        <select
                                                            className={inputClass}
                                                            value={credit.role}
                                                            onChange={(event) =>
                                                                updateArtistCredit(
                                                                    index,
                                                                    creditIndex,
                                                                    "role",
                                                                    event.target.value
                                                                )
                                                            }
                                                        >
                                                            <option value="SINGER">Singer</option>
                                                            <option value="COMPOSER">Composer</option>
                                                            <option value="LYRICIST">Lyricist</option>
                                                            <option value="MUSIC_DIRECTOR">Music Director</option>
                                                            <option value="PRODUCER">Producer</option>
                                                        </select>
                                                    </div>

                                                    {track.artistCredits.length > 1 && (
                                                        <div className="sm:col-span-2 flex justify-end">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    removeArtistCredit(index, creditIndex)
                                                                }
                                                                className="w-full sm:w-auto px-3 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold transition"
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Error Alert */}
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm flex items-start gap-3">
                            <span className="text-lg leading-none">⚠️</span>
                            <p className="font-medium">{error}</p>
                        </div>
                    )}

                    {/* Submit Action Button */}
                    <button
                        type="submit"
                        disabled={loading || tracks.some((track) => !track.audioFile)}
                        className="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-gray-950 font-bold py-4 rounded-2xl shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transition-all duration-200 flex items-center justify-center gap-2 text-base"
                    >
                        {loading ? (
                            <>
                                <span className="w-5 h-5 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                                <span>Submitting Album & Uploading MP3s...</span>
                            </>
                        ) : createdSubmission ? (
                            <>
                                <span>↻ Retry Remaining Uploads</span>
                            </>
                        ) : (
                            <>
                                <span>🚀 Submit Album for Review</span>
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AlbumSubmissionPage;