import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    getAlbumSubmissionDetails,
    updateAlbumSubmission,
    uploadAlbumSubmissionArtwork,
    updateSubmissionTrack,
    addSubmissionTrack,
    removeSubmissionTrack,
    uploadTrackAudio,
    addSubmissionArtistCredit,
    updateSubmissionArtistCredit,
    removeSubmissionArtistCredit,
    manuallyCreateSubmissionArtist,
} from "../services/album-submission.service";

import type {
    AlbumSubmissionDetailResponse,
    UpdateAlbumSubmissionRequest,
    UpdateSubmissionTrackRequest,
    AddSubmissionTrackRequest,
    TrackArtistCreditRole,
} from "../types/album-submission.types";

function EditAlbumSubmissionPage() {
    const { submissionId } = useParams();
    const navigate = useNavigate();

    const [submission, setSubmission] =
        useState<AlbumSubmissionDetailResponse | null>(null);

    const [album, setAlbum] = useState({
        title: "",
        description: "",
        coverImageUrl: "",
        releaseDate: "",
        language: "",
        genre: "",
    });

    const [trackForms, setTrackForms] = useState<
        Record<number, { title: string; durationSeconds: string }>
    >({});

    const [newTrack, setNewTrack] = useState({
        title: "",
        durationSeconds: "",
    });

    const [newTrackAudio, setNewTrackAudio] = useState<File | null>(null);
    const [trackSaving, setTrackSaving] = useState(false);

    const [creditForms, setCreditForms] = useState<
        Record<number, { artistName: string; role: TrackArtistCreditRole }>
    >({});

    const [creditSaving, setCreditSaving] = useState(false);

    const [manualCredit, setManualCredit] = useState<{
        trackId: number;
        creditId: number;
        artistName: string;
    } | null>(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [artworkUploading, setArtworkUploading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const inputClass =
        "w-full bg-gray-950/90 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20 transition";

    useEffect(() => {
        const loadSubmission = async () => {
            try {
                if (!submissionId) {
                    throw new Error("Invalid album submission ID.");
                }

                const data = await getAlbumSubmissionDetails(
                    Number(submissionId)
                );

                setSubmission(data);

                setAlbum({
                    title: data.title ?? "",
                    description: data.description ?? "",
                    coverImageUrl: data.coverImageUrl ?? "",
                    releaseDate: data.releaseDate ?? "",
                    language: data.language ?? "",
                    genre: data.genre ?? "",
                });

                const forms: Record<number, { title: string; durationSeconds: string }> = {};
                data.tracks.forEach((track) => {
                    forms[track.trackId] = {
                        title: track.title,
                        durationSeconds: track.durationSeconds?.toString() ?? "",
                    };
                });
                setTrackForms(forms);
            } catch (err: any) {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Failed to load album."
                );
            } finally {
                setLoading(false);
            }
        };

        loadSubmission();
    }, [submissionId]);

    const updateAlbumField = (field: string, value: string) => {
        setAlbum((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleArtworkUpload = async (file?: File) => {
        if (!file || !submissionId) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setError("Please select a JPG, PNG or WEBP image.");
            return;
        }

        try {
            setArtworkUploading(true);
            setError("");
            setSuccess("");

            const artworkUrl = await uploadAlbumSubmissionArtwork(
                Number(submissionId),
                file
            );

            setAlbum((previous) => ({
                ...previous,
                coverImageUrl: artworkUrl,
            }));

            setSuccess("Artwork uploaded successfully.");
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Artwork upload failed."
            );
        } finally {
            setArtworkUploading(false);
        }
    };

    const handleSave = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!submissionId) return;

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const request: UpdateAlbumSubmissionRequest = {
                title: album.title,
                description: album.description || undefined,
                coverImageUrl: album.coverImageUrl || undefined,
                releaseDate: album.releaseDate || undefined,
                language: album.language || undefined,
                genre: album.genre || undefined,
            };

            await updateAlbumSubmission(
                Number(submissionId),
                request
            );

            navigate("/distributor/albums");
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Failed to update album."
            );
        } finally {
            setSaving(false);
        }
    };

    const refreshSubmission = async () => {
        if (!submissionId) return;

        const updated = await getAlbumSubmissionDetails(Number(submissionId));
        setSubmission(updated);

        const forms: Record<number, { title: string; durationSeconds: string }> = {};

        updated.tracks.forEach((track) => {
            forms[track.trackId] = {
                title: track.title,
                durationSeconds: track.durationSeconds?.toString() ?? "",
            };
        });

        setTrackForms(forms);
    };

    const handleUpdateTrack = async (trackId: number) => {
        if (!submissionId) return;

        const track = submission?.tracks.find((item) => item.trackId === trackId);
        const form = trackForms[trackId];

        if (!track || !form?.title.trim()) {
            setError("Track title is required.");
            return;
        }

        try {
            setTrackSaving(true);
            setError("");
            setSuccess("");

            const request: UpdateSubmissionTrackRequest = {
                title: form.title.trim(),
                trackNumber: track.trackNumber,
                durationSeconds: form.durationSeconds
                    ? Number(form.durationSeconds)
                    : undefined,
                isrc: track.isrc ?? undefined,
                coverImageUrl: track.coverImageUrl ?? undefined,
            };

            await updateSubmissionTrack(
                Number(submissionId),
                trackId,
                request
            );

            await refreshSubmission();
            setSuccess(`"${form.title}" updated successfully.`);
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to update track.");
        } finally {
            setTrackSaving(false);
        }
    };

    const handleReplaceTrackAudio = async (
        trackId: number,
        file?: File
    ) => {
        if (!submissionId || !file) return;

        if (file.type !== "audio/mpeg" && !file.name.toLowerCase().endsWith(".mp3")) {
            setError("Please select an MP3 audio file.");
            return;
        }

        try {
            setTrackSaving(true);
            setError("");
            setSuccess("");

            await uploadTrackAudio(Number(submissionId), trackId, file);

            setSuccess("Track audio replaced successfully.");
        } catch (err: any) {
            setError(err.response?.data?.message || "Audio replacement failed.");
        } finally {
            setTrackSaving(false);
        }
    };

    const handleAddTrack = async () => {
        if (!submissionId || !newTrack.title.trim()) {
            setError("Please enter a track title.");
            return;
        }

        if (!newTrackAudio) {
            setError("Please select an MP3 file for the new track.");
            return;
        }

        if (
            newTrackAudio.type !== "audio/mpeg" &&
            !newTrackAudio.name.toLowerCase().endsWith(".mp3")
        ) {
            setError("Please select an MP3 audio file.");
            return;
        }

        try {
            setTrackSaving(true);
            setError("");
            setSuccess("");

            const nextTrackNumber =
                Math.max(0, ...(submission?.tracks.map((track) => track.trackNumber) ?? [])) + 1;

            const request: AddSubmissionTrackRequest = {
                title: newTrack.title.trim(),
                trackNumber: nextTrackNumber,
                durationSeconds: newTrack.durationSeconds
                    ? Number(newTrack.durationSeconds)
                    : undefined,
            };

            const updated = await addSubmissionTrack(
                Number(submissionId),
                request
            );

            const createdTrack = updated.tracks.find(
                (track) => track.trackNumber === nextTrackNumber
            );

            if (!createdTrack) {
                throw new Error("Track was created, but its details could not be loaded.");
            }

            await uploadTrackAudio(
                Number(submissionId),
                createdTrack.trackId,
                newTrackAudio
            );

            setNewTrack({ title: "", durationSeconds: "" });
            setNewTrackAudio(null);

            await refreshSubmission();
            setSuccess("New track added successfully.");
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to add track."
            );
        } finally {
            setTrackSaving(false);
        }
    };

    const handleRemoveTrack = async (trackId: number) => {
        if (!submissionId) return;

        if (!window.confirm("Are you sure you want to remove this track?")) {
            return;
        }

        try {
            setTrackSaving(true);
            setError("");
            setSuccess("");

            const updated = await removeSubmissionTrack(
                Number(submissionId),
                trackId
            );

            setSubmission(updated);

            const forms: Record<number, { title: string; durationSeconds: string }> = {};

            updated.tracks.forEach((track) => {
                forms[track.trackId] = {
                    title: track.title,
                    durationSeconds: track.durationSeconds?.toString() ?? "",
                };
            });

            setTrackForms(forms);
            setSuccess("Track removed successfully.");
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to remove track.");
        } finally {
            setTrackSaving(false);
        }
    };

    const handleAddArtistCredit = async (trackId: number) => {
        if (!submissionId) return;

        const form = creditForms[trackId];

        if (!form?.artistName.trim()) {
            setError("Please enter an artist name.");
            return;
        }

        try {
            setCreditSaving(true);
            setError("");
            setSuccess("");

            const response = await addSubmissionArtistCredit(
                Number(submissionId),
                trackId,
                {
                    artistName: form.artistName.trim(),
                    role: form.role,
                }
            );

            if (response.requiresManualCreation) {
                const track = response.submission.tracks.find(
                    (item) => item.trackId === trackId
                );

                const unresolvedCredit = [...(track?.artistCredits ?? [])]
                    .reverse()
                    .find(
                        (credit) =>
                            credit.artistName.toLowerCase() ===
                                form.artistName.trim().toLowerCase() &&
                            !credit.catalogPersonId
                    );

                if (unresolvedCredit) {
                    setManualCredit({
                        trackId,
                        creditId: unresolvedCredit.creditId,
                        artistName: unresolvedCredit.artistName,
                    });
                }

                setSuccess(response.message);
            } else {
                setSubmission(response.submission);

                setSuccess(response.message || "Artist added successfully.");

                setCreditForms((previous) => ({
                    ...previous,
                    [trackId]: {
                        artistName: "",
                        role: "SINGER",
                    },
                }));
            }
        } catch (err: any) {
            setError(
                err.response?.data?.message || "Failed to add artist."
            );
        } finally {
            setCreditSaving(false);
        }
    };

    const handleChangeArtistRole = async (
        trackId: number,
        creditId: number,
        role: TrackArtistCreditRole
    ) => {
        if (!submissionId) return;

        try {
            setCreditSaving(true);
            setError("");
            setSuccess("");

            await updateSubmissionArtistCredit(
                Number(submissionId),
                trackId,
                creditId,
                { role }
            );

            await refreshSubmission();

            setSuccess("Artist role updated successfully.");
        } catch (err: any) {
            setError(
                err.response?.data?.message || "Failed to update artist role."
            );
        } finally {
            setCreditSaving(false);
        }
    };

    const handleRemoveArtistCredit = async (
        trackId: number,
        creditId: number
    ) => {
        if (!submissionId) return;

        if (!window.confirm("Remove this artist from the track?")) {
            return;
        }

        try {
            setCreditSaving(true);
            setError("");
            setSuccess("");

            await removeSubmissionArtistCredit(
                Number(submissionId),
                trackId,
                creditId
            );

            await refreshSubmission();

            setSuccess("Artist removed successfully.");
        } catch (err: any) {
            setError(
                err.response?.data?.message || "Failed to remove artist."
            );
        } finally {
            setCreditSaving(false);
        }
    };

    const handleManualArtistCreation = async () => {
        if (!submissionId || !manualCredit) return;

        try {
            setCreditSaving(true);
            setError("");
            setSuccess("");

            await manuallyCreateSubmissionArtist(
                Number(submissionId),
                manualCredit.trackId,
                manualCredit.creditId
            );

            setManualCredit(null);

            await refreshSubmission();

            setSuccess("Artist created and added successfully.");
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Failed to create artist."
            );
        } finally {
            setCreditSaving(false);
        }
    };

    const handleCancelManualArtist = async () => {
        if (!submissionId || !manualCredit) return;

        try {
            setCreditSaving(true);
            setError("");
            setSuccess("");

            await removeSubmissionArtistCredit(
                Number(submissionId),
                manualCredit.trackId,
                manualCredit.creditId
            );

            setManualCredit(null);

            await refreshSubmission();

            setSuccess("Unresolved artist discarded.");
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Failed to discard artist."
            );
        } finally {
            setCreditSaving(false);
        }
    };

    const statusBadgeStyle: Record<string, string> = {
        PENDING_REVIEW:
            "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
        APPROVED:
            "bg-green-500/10 text-green-400 border-green-500/30",
        REJECTED:
            "bg-red-500/10 text-red-400 border-red-500/30",
    };

    const statusDotStyle: Record<string, string> = {
        PENDING_REVIEW: "bg-yellow-400 animate-pulse",
        APPROVED: "bg-green-400",
        REJECTED: "bg-red-400",
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm tracking-wide">
                    Loading album studio...
                </p>
            </div>
        );
    }

    if (!submission) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-gray-900/80 backdrop-blur-xl border border-red-500/30 rounded-3xl p-8 text-center shadow-2xl">
                    <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-2xl mx-auto mb-4">
                        💿
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">
                        Album Not Found
                    </h2>
                    <p className="text-red-400 text-sm mb-6">
                        {error || "Album not found."}
                    </p>
                    <button
                        onClick={() => navigate("/distributor/albums")}
                        className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-green-400 font-semibold px-6 py-3 rounded-xl transition"
                    >
                        <span>← Back to My Albums</span>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen overflow-y-auto bg-gray-950 text-white p-6 md:p-10 !pb-48 relative">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-5xl mx-auto relative z-10">
                {/* Back Navigation */}
                <button
                    type="button"
                    onClick={() => navigate("/distributor/albums")}
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-6 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">
                        ←
                    </span>
                    <span>Back to My Albums</span>
                </button>

                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 mb-8 border-b border-gray-800/80">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5 mb-3">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-wider">
                                <span>✏️ Release Editor</span>
                            </span>

                            <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                                    statusBadgeStyle[submission.status] ||
                                    "bg-gray-800 text-gray-300 border-gray-700"
                                }`}
                            >
                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                        statusDotStyle[submission.status] ||
                                        "bg-gray-400"
                                    }`}
                                />
                                {submission.status.replaceAll("_", " ")}
                            </span>

                            {submission.publishedAt && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                    ✓ Published
                                </span>
                            )}
                        </div>

                        <h1 className="text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                            Update Album
                        </h1>

                        <p className="text-gray-400 mt-2 text-sm md:text-base">
                            Edit album metadata, swap cover artwork, manage audio files, and update artist credits.
                        </p>
                    </div>

                    <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl px-4 py-3 self-start md:self-auto">
                        <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">
                            Total Tracks
                        </p>
                        <p className="text-xl font-bold text-green-400 mt-0.5 tabular-nums">
                            {submission.tracks.length}
                        </p>
                    </div>
                </div>

                {/* Sticky / Top Notification Banners */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6 text-sm flex items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                            <span className="text-lg leading-none">⚠️</span>
                            <p className="font-medium">{error}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setError("")}
                            className="text-xs opacity-60 hover:opacity-100 px-2 py-1"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {success && (
                    <div className="bg-green-500/10 border border-green-500/30 text-green-300 rounded-xl p-4 mb-6 text-sm flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <span className="text-lg leading-none">✅</span>
                            <p className="font-medium">{success}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setSuccess("")}
                            className="text-xs opacity-60 hover:opacity-100 px-2 py-1"
                        >
                            ✕
                        </button>
                    </div>
                )}

                <form onSubmit={handleSave} className="space-y-8">
                    {/* Album Details Section */}
                    <section className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 md:p-8 shadow-xl shadow-black/20">
                        <div className="flex items-center gap-2.5 mb-6">
                            <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
                            <h2 className="text-xl font-bold text-white">
                                Album Details
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                            {/* Left Artwork Column */}
                            <div className="lg:col-span-4 space-y-3">
                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Album Cover Artwork
                                </label>

                                <label className="block relative group cursor-pointer">
                                    {album.coverImageUrl ? (
                                        <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                                            <img
                                                src={album.coverImageUrl}
                                                alt="Album artwork"
                                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                            />
                                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-center p-4">
                                                <span className="text-sm font-semibold text-white">
                                                    Change Cover Art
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
                                                {artworkUploading
                                                    ? "Uploading artwork..."
                                                    : "Upload Album Cover"}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                JPG, PNG, or WEBP
                                            </p>
                                        </div>
                                    )}

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        disabled={artworkUploading}
                                        onChange={(e) =>
                                            handleArtworkUpload(e.target.files?.[0])
                                        }
                                    />
                                </label>

                                {artworkUploading && (
                                    <div className="flex items-center gap-2 text-xs text-green-400">
                                        <span className="w-3.5 h-3.5 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
                                        <span>Uploading new artwork...</span>
                                    </div>
                                )}
                            </div>

                            {/* Right Metadata Inputs */}
                            <div className="lg:col-span-8 space-y-5">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                        Album Title <span className="text-green-400">*</span>
                                    </label>
                                    <input
                                        className={inputClass}
                                        required
                                        value={album.title}
                                        onChange={(e) =>
                                            updateAlbumField("title", e.target.value)
                                        }
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        className={inputClass}
                                        rows={3}
                                        placeholder="Describe this album..."
                                        value={album.description}
                                        onChange={(e) =>
                                            updateAlbumField("description", e.target.value)
                                        }
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                            Release Date
                                        </label>
                                        <input
                                            type="date"
                                            className={inputClass}
                                            value={album.releaseDate}
                                            onChange={(e) =>
                                                updateAlbumField("releaseDate", e.target.value)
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
                                                updateAlbumField("language", e.target.value)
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
                                                updateAlbumField("genre", e.target.value)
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

                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={saving || artworkUploading}
                                        className="w-full sm:w-auto bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 text-gray-950 font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-green-500/20 transition flex items-center justify-center gap-2 text-sm"
                                    >
                                        {saving ? (
                                            <>
                                                <span className="w-4 h-4 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                                                <span>Saving Album...</span>
                                            </>
                                        ) : (
                                            <span>💾 Save Album Details & Return</span>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Track Management Section */}
                    <section className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 md:p-8 shadow-xl shadow-black/20 space-y-6">
                        <div className="pb-4 border-b border-gray-800/80">
                            <div className="flex items-center gap-2.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                                <h2 className="text-xl font-bold text-white">
                                    Track Management
                                </h2>
                            </div>
                            <p className="text-gray-400 text-sm mt-1">
                                Edit track metadata, replace master MP3 audio, or manage artist credits for each song.
                            </p>
                        </div>

                        <div className="space-y-6">
                            {submission.tracks.map((track) => (
                                <div
                                    key={track.trackId}
                                    className="bg-gray-950/80 border border-gray-800 hover:border-gray-700 rounded-2xl p-5 md:p-6 space-y-5 transition"
                                >
                                    {/* Track Card Header */}
                                    <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-gray-800/80">
                                        <div className="flex items-center gap-3">
                                            <span className="w-8 h-8 rounded-lg bg-gray-900 border border-gray-800 text-green-400 font-bold text-sm flex items-center justify-center tabular-nums">
                                                {track.trackNumber}
                                            </span>
                                            <div>
                                                <h3 className="font-bold text-base text-white">
                                                    {track.title}
                                                </h3>
                                                <p className="text-xs text-gray-500">
                                                    Track #{track.trackNumber}
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={trackSaving || submission.tracks.length <= 1}
                                            onClick={() => handleRemoveTrack(track.trackId)}
                                            className="px-3.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-xs font-semibold disabled:opacity-40 transition"
                                        >
                                            ✕ Remove Track
                                        </button>
                                    </div>

                                    {/* Track Metadata Inputs */}
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                                        <div className="md:col-span-6">
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                                Track Title
                                            </label>
                                            <input
                                                className={inputClass}
                                                value={trackForms[track.trackId]?.title ?? track.title}
                                                onChange={(e) =>
                                                    setTrackForms((previous) => ({
                                                        ...previous,
                                                        [track.trackId]: {
                                                            title: e.target.value,
                                                            durationSeconds:
                                                                previous[track.trackId]?.durationSeconds ??
                                                                track.durationSeconds?.toString() ??
                                                                "",
                                                        },
                                                    }))
                                                }
                                            />
                                        </div>

                                        <div className="md:col-span-3">
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                                Duration (sec)
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                className={inputClass}
                                                value={
                                                    trackForms[track.trackId]?.durationSeconds ??
                                                    track.durationSeconds?.toString() ??
                                                    ""
                                                }
                                                onChange={(e) =>
                                                    setTrackForms((previous) => ({
                                                        ...previous,
                                                        [track.trackId]: {
                                                            title:
                                                                previous[track.trackId]?.title ??
                                                                track.title,
                                                            durationSeconds: e.target.value,
                                                        },
                                                    }))
                                                }
                                            />
                                        </div>

                                        <div className="md:col-span-3">
                                            <button
                                                type="button"
                                                disabled={trackSaving}
                                                onClick={() => handleUpdateTrack(track.trackId)}
                                                className="w-full bg-green-400 hover:bg-green-300 text-gray-950 px-4 py-3 rounded-xl text-xs font-bold disabled:opacity-50 transition"
                                            >
                                                Save Track Info
                                            </button>
                                        </div>
                                    </div>

                                    {/* Replace Track Audio */}
                                    <div className="pt-4 border-t border-gray-800/80">
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                            Replace Track Audio (MP3)
                                        </label>

                                        <label className="flex items-center justify-between gap-3 w-full bg-gray-900/70 hover:bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl px-4 py-3 text-sm cursor-pointer transition">
                                            <div className="flex items-center gap-2.5 text-gray-400">
                                                <span>🎧</span>
                                                <span>Upload a replacement .mp3 master file...</span>
                                            </div>
                                            <span className="text-xs font-semibold px-3 py-1 rounded-md bg-gray-800 text-gray-300">
                                                Select MP3
                                            </span>
                                            <input
                                                type="file"
                                                accept=".mp3,audio/mpeg"
                                                disabled={trackSaving}
                                                className="hidden"
                                                onChange={(e) =>
                                                    handleReplaceTrackAudio(
                                                        track.trackId,
                                                        e.target.files?.[0]
                                                    )
                                                }
                                            />
                                        </label>
                                    </div>

                                    {/* Artist Credits */}
                                    <div className="pt-4 border-t border-gray-800/80">
                                        <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-300 mb-3">
                                            Artist Credits
                                        </h4>

                                        <div className="space-y-2.5 mb-4">
                                            {track.artistCredits.map((credit) => (
                                                <div
                                                    key={credit.creditId}
                                                    className="flex flex-wrap items-center justify-between gap-3 bg-gray-900/80 border border-gray-800 p-3.5 rounded-xl"
                                                >
                                                    <div className="flex items-center gap-3 min-w-[160px] flex-1">
                                                        <div className="w-8 h-8 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-xs font-bold text-gray-300 shrink-0">
                                                            {credit.artistName[0]?.toUpperCase() || "🎤"}
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-sm text-white">
                                                                {credit.artistName}
                                                            </p>
                                                            <p
                                                                className={`text-xs mt-0.5 ${
                                                                    credit.resolved
                                                                        ? "text-green-400"
                                                                        : "text-yellow-400"
                                                                }`}
                                                            >
                                                                {credit.resolved
                                                                    ? "✓ Linked to catalog"
                                                                    : "⏳ Not linked"}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2.5">
                                                        <select
                                                            value={credit.role}
                                                            disabled={creditSaving}
                                                            onChange={(e) =>
                                                                handleChangeArtistRole(
                                                                    track.trackId,
                                                                    credit.creditId,
                                                                    e.target.value as TrackArtistCreditRole
                                                                )
                                                            }
                                                            className="bg-gray-950 border border-gray-700 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-green-400"
                                                        >
                                                            <option value="SINGER">Singer</option>
                                                            <option value="COMPOSER">Composer</option>
                                                            <option value="LYRICIST">Lyricist</option>
                                                            <option value="MUSIC_DIRECTOR">Music Director</option>
                                                            <option value="PRODUCER">Producer</option>
                                                        </select>

                                                        <button
                                                            type="button"
                                                            disabled={creditSaving}
                                                            onClick={() =>
                                                                handleRemoveArtistCredit(
                                                                    track.trackId,
                                                                    credit.creditId
                                                                )
                                                            }
                                                            className="px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold disabled:opacity-50 transition"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Add Artist Credit Row */}
                                        <div className="flex flex-wrap gap-2.5 bg-gray-900/50 border border-gray-800/80 p-3 rounded-xl">
                                            <input
                                                type="text"
                                                placeholder="Enter artist name to add..."
                                                value={creditForms[track.trackId]?.artistName ?? ""}
                                                onChange={(e) =>
                                                    setCreditForms((previous) => ({
                                                        ...previous,
                                                        [track.trackId]: {
                                                            artistName: e.target.value,
                                                            role: previous[track.trackId]?.role ?? "SINGER",
                                                        },
                                                    }))
                                                }
                                                className="flex-1 min-w-[180px] bg-gray-950 border border-gray-800 focus:border-green-400 outline-none rounded-lg px-3.5 py-2.5 text-sm text-white"
                                            />

                                            <select
                                                value={creditForms[track.trackId]?.role ?? "SINGER"}
                                                onChange={(e) =>
                                                    setCreditForms((previous) => ({
                                                        ...previous,
                                                        [track.trackId]: {
                                                            artistName:
                                                                previous[track.trackId]?.artistName ?? "",
                                                            role: e.target.value as TrackArtistCreditRole,
                                                        },
                                                    }))
                                                }
                                                className="bg-gray-950 border border-gray-800 focus:border-green-400 outline-none rounded-lg px-3.5 py-2.5 text-sm text-white"
                                            >
                                                <option value="SINGER">Singer</option>
                                                <option value="COMPOSER">Composer</option>
                                                <option value="LYRICIST">Lyricist</option>
                                                <option value="MUSIC_DIRECTOR">Music Director</option>
                                                <option value="PRODUCER">Producer</option>
                                            </select>

                                            <button
                                                type="button"
                                                disabled={creditSaving}
                                                onClick={() => handleAddArtistCredit(track.trackId)}
                                                className="bg-green-500 hover:bg-green-400 text-gray-950 text-xs font-bold px-5 py-2.5 rounded-lg disabled:opacity-50 transition"
                                            >
                                                {creditSaving ? "Saving..." : "+ Add Artist"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Add New Track Box */}
                        <div className="bg-gray-950/90 border border-dashed border-gray-700 rounded-2xl p-6 space-y-5">
                            <div className="flex items-center gap-2">
                                <span className="text-green-400 font-bold">+</span>
                                <h3 className="text-lg font-bold text-white">
                                    Add New Track to Album
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                        Track Title
                                    </label>
                                    <input
                                        className={inputClass}
                                        placeholder="Enter new track title"
                                        value={newTrack.title}
                                        onChange={(e) =>
                                            setNewTrack((previous) => ({
                                                ...previous,
                                                title: e.target.value,
                                            }))
                                        }
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                        Duration (seconds)
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        className={inputClass}
                                        placeholder="e.g. 210"
                                        value={newTrack.durationSeconds}
                                        onChange={(e) =>
                                            setNewTrack((previous) => ({
                                                ...previous,
                                                durationSeconds: e.target.value,
                                            }))
                                        }
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                    Track Audio (MP3)
                                </label>

                                <label
                                    className={`flex items-center justify-between gap-3 w-full bg-gray-900 border ${
                                        newTrackAudio
                                            ? "border-green-500/40 bg-green-500/5"
                                            : "border-gray-800 hover:border-gray-700"
                                    } rounded-xl px-4 py-3 text-sm cursor-pointer transition`}
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <span>{newTrackAudio ? "🎵" : "📁"}</span>
                                        <span
                                            className={`truncate ${
                                                newTrackAudio
                                                    ? "text-green-400 font-medium"
                                                    : "text-gray-400"
                                            }`}
                                        >
                                            {newTrackAudio
                                                ? newTrackAudio.name
                                                : "Select .mp3 audio file for new track..."}
                                        </span>
                                    </div>
                                    <span className="text-xs font-semibold px-3 py-1 rounded-md bg-gray-800 text-gray-300 shrink-0">
                                        Browse
                                    </span>
                                    <input
                                        type="file"
                                        accept=".mp3,audio/mpeg"
                                        className="hidden"
                                        disabled={trackSaving}
                                        onChange={(e) =>
                                            setNewTrackAudio(e.target.files?.[0] ?? null)
                                        }
                                    />
                                </label>
                            </div>

                            <button
                                type="button"
                                disabled={trackSaving}
                                onClick={handleAddTrack}
                                className="w-full bg-green-400 hover:bg-green-300 text-gray-950 font-bold py-3.5 rounded-xl disabled:opacity-50 transition flex items-center justify-center gap-2 text-sm"
                            >
                                {trackSaving ? (
                                    <>
                                        <span className="w-4 h-4 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                                        <span>Processing...</span>
                                    </>
                                ) : (
                                    <span>+ Add Track to Album</span>
                                )}
                            </button>
                        </div>
                    </section>
                </form>
            </div>

            {/* Manual Artist Creation Modal */}
            {manualCredit && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
                    <div className="w-full max-w-md rounded-3xl border border-gray-800 bg-gray-900/95 p-7 shadow-2xl">
                        <div className="w-12 h-12 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-2xl mb-4">
                            🎤
                        </div>

                        <h2 className="text-xl font-bold text-white mb-2">
                            Artist Not Found
                        </h2>

                        <p className="text-gray-400 text-sm mb-4">
                            We couldn't find a unique matching artist in the Music Catalog.
                        </p>

                        <div className="bg-gray-950/90 border border-gray-800 rounded-xl p-4 mb-5">
                            <p className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold mb-1">
                                Artist Name
                            </p>
                            <p className="font-bold text-base text-green-400">
                                {manualCredit.artistName}
                            </p>
                        </div>

                        <p className="text-xs text-gray-400 mb-6 leading-relaxed">
                            Create this artist as a new entry in the Music Catalog and link them to this track?
                        </p>

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                disabled={creditSaving}
                                onClick={handleCancelManualArtist}
                                className="rounded-xl border border-gray-700 hover:bg-gray-800 px-4 py-2.5 text-sm font-medium text-gray-300 transition"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                disabled={creditSaving}
                                onClick={handleManualArtistCreation}
                                className="rounded-xl bg-green-400 hover:bg-green-300 px-5 py-2.5 text-sm font-bold text-gray-950 disabled:opacity-50 transition"
                            >
                                {creditSaving ? "Creating..." : "Create & Add Artist"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EditAlbumSubmissionPage;