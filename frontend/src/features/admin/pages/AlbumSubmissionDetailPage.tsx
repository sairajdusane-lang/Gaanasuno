import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
    getAlbumSubmissionDetails,
    resolveArtistCredit,
    publishAlbumSubmission,
    type AlbumSubmissionDetail,
    type AlbumPublishingResponse,
} from "../services/admin.service";
import {
    searchCatalogPeople,
    createCatalogPerson,
    type CatalogPerson,
} from "../services/catalog.service";

function AlbumSubmissionDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [submission, setSubmission] =
        useState<AlbumSubmissionDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchQueries, setSearchQueries] =
        useState<Record<number, string>>({});
    const [searchResults, setSearchResults] =
        useState<Record<number, CatalogPerson[]>>({});
    const [searchLoading, setSearchLoading] = useState<number | null>(null);
    const [resolvingCredit, setResolvingCredit] = useState<number | null>(null);
    const [creatingCredit, setCreatingCredit] = useState<number | null>(null);

    const [publishing, setPublishing] = useState(false);
    const [publishResult, setPublishResult] =
        useState<AlbumPublishingResponse | null>(null);

    const loadDetails = async () => {
        if (!id || !Number.isInteger(Number(id))) {
            setError("Invalid submission ID.");
            return;
        }

        try {
            const data = await getAlbumSubmissionDetails(Number(id));
            setSubmission(data);
            setError("");
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load submission details."
                );
            } else {
                setError("Something went wrong.");
            }
        }
    };

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            await loadDetails();
            setLoading(false);
        };

        load();
    }, [id]);

    const formatDuration = (seconds: number | null) => {
        if (seconds === null) return "Not provided";

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
    };

    const handleSearch = async (creditId: number) => {
        const query = searchQueries[creditId]?.trim();

        if (!query) return;

        try {
            setSearchLoading(creditId);
            setError("");

            const people = await searchCatalogPeople(query);

            setSearchResults((previous) => ({
                ...previous,
                [creditId]: people,
            }));
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                    "Unable to search Music Catalog artists."
                );
            } else {
                setError("Artist search failed.");
            }
        } finally {
            setSearchLoading(null);
        }
    };

    const handleResolveCredit = async (
        trackId: number,
        creditId: number,
        personId: number
    ) => {
        if (!id) return;

        try {
            setResolvingCredit(creditId);
            setError("");

            await resolveArtistCredit(
                Number(id),
                trackId,
                creditId,
                personId
            );

            await loadDetails();

            setSearchResults((previous) => ({
                ...previous,
                [creditId]: [],
            }));
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                    "Unable to resolve artist credit."
                );
            } else {
                setError("Artist resolution failed.");
            }
        } finally {
            setResolvingCredit(null);
        }
    };

    const handleCreateAndResolveCredit = async (
        trackId: number,
        creditId: number,
        artistName: string,
        role: string
    ) => {
        if (!id || !artistName.trim()) return;

        try {
            setCreatingCredit(creditId);
            setError("");

            // Create the artist in Music Catalog
            const person = await createCatalogPerson({
                name: artistName.trim(),
                roles: [role],
            });

            // Immediately resolve this submission's artist credit
            await resolveArtistCredit(
                Number(id),
                trackId,
                creditId,
                person.id
            );

            await loadDetails();

            setSearchResults((previous) => ({
                ...previous,
                [creditId]: [],
            }));
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                    "Unable to create and resolve artist."
                );
            } else {
                setError("Artist creation failed.");
            }
        } finally {
            setCreatingCredit(null);
        }
    };

    const handlePublish = async () => {
        if (!id) return;

        try {
            setPublishing(true);
            setError("");
            setPublishResult(null);

            const result = await publishAlbumSubmission(Number(id));

            setPublishResult(result);
            await loadDetails();
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                    "Unable to publish album."
                );
            } else {
                setError("Album publishing failed.");
            }
        } finally {
            setPublishing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm tracking-wide">
                    Loading submission details...
                </p>
            </div>
        );
    }

    if (error && !submission) {
        return (
            <div className="min-h-screen bg-gray-950 text-white p-8 flex flex-col items-center justify-center">
                <div className="max-w-md w-full bg-gray-900 border border-red-500/30 rounded-2xl p-6 text-center">
                    <p className="text-red-400 font-medium mb-6">{error}</p>
                    <button
                        onClick={() => navigate("/admin/album-submissions")}
                        className="inline-flex items-center gap-2 text-green-400 hover:text-green-300 font-medium"
                    >
                        <span>← Back to submissions</span>
                    </button>
                </div>
            </div>
        );
    }

    if (!submission) return null;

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

    const totalCreditsCount = submission.tracks.reduce(
        (acc, track) => acc + track.artistCredits.length,
        0
    );
    const resolvedCreditsCount = submission.tracks.reduce(
        (acc, track) =>
            acc + track.artistCredits.filter((c) => c.resolved).length,
        0
    );
    const allCreditsResolved = totalCreditsCount === resolvedCreditsCount;

    return (
        <div className="h-screen overflow-y-auto bg-gray-950 text-white p-6 md:p-10 !pb-48 relative">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-6xl mx-auto relative z-10">
                {/* Back Navigation */}
                <button
                    onClick={() => navigate("/admin/album-submissions")}
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-6 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">
                        ←
                    </span>
                    <span>Back to submissions</span>
                </button>

                {/* Error Alert */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl p-4 mb-6 flex items-start gap-3">
                        <span className="text-lg leading-none">⚠️</span>
                        <p className="text-sm font-medium">{error}</p>
                    </div>
                )}

                {/* Hero Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 mb-8 border-b border-gray-800/80">
                    <div>
                        <div className="flex flex-wrap items-center gap-3 mb-3">
                            <span className="px-3 py-1 rounded-full bg-gray-900 border border-gray-800 text-xs font-medium text-gray-400 tabular-nums">
                                Submission #{submission.submissionId}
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
                            {submission.title}
                        </h1>
                    </div>

                    {/* Resolution Progress Pill */}
                    <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-xl px-4 py-3 self-start md:self-auto">
                        <p className="text-xs text-gray-400">Artist Credits</p>
                        <div className="flex items-center gap-2 mt-1">
                            <span
                                className={`text-lg font-bold tabular-nums ${
                                    allCreditsResolved
                                        ? "text-green-400"
                                        : "text-yellow-400"
                                }`}
                            >
                                {resolvedCreditsCount} / {totalCreditsCount}
                            </span>
                            <span className="text-xs text-gray-500">resolved</span>
                        </div>
                    </div>
                </div>

                {/* Top Grid: Artwork + Album & Distributor Info */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Artwork Column */}
                    <div className="lg:col-span-4">
                        <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-4 shadow-xl shadow-black/20">
                            {submission.coverImageUrl ? (
                                <img
                                    src={submission.coverImageUrl}
                                    alt={`${submission.title} cover`}
                                    className="w-full aspect-square object-cover rounded-xl border border-white/10 shadow-lg"
                                />
                            ) : (
                                <div className="w-full aspect-square bg-gradient-to-br from-gray-800 to-gray-950 rounded-xl border border-gray-800 flex flex-col items-center justify-center text-gray-500 gap-2">
                                    <span className="text-4xl">💿</span>
                                    <span className="text-sm">No cover image</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Metadata Column */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Album Information Card */}
                        <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 shadow-xl shadow-black/20">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-5">
                                <span className="w-2 h-2 rounded-full bg-green-400" />
                                <span>Album Information</span>
                            </h2>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                    <p className="text-gray-500 text-xs">Release Date</p>
                                    <p className="font-semibold text-sm text-gray-200 mt-1">
                                        {submission.releaseDate || "Not provided"}
                                    </p>
                                </div>

                                <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                    <p className="text-gray-500 text-xs">Language</p>
                                    <p className="font-semibold text-sm text-gray-200 mt-1">
                                        {submission.language || "Not provided"}
                                    </p>
                                </div>

                                <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                    <p className="text-gray-500 text-xs">Genre</p>
                                    <p className="font-semibold text-sm text-gray-200 mt-1">
                                        {submission.genre || "Not provided"}
                                    </p>
                                </div>

                                <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                    <p className="text-gray-500 text-xs">Total Tracks</p>
                                    <p className="font-semibold text-sm text-gray-200 mt-1 tabular-nums">
                                        {submission.tracks.length}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 pt-5 border-t border-gray-800/80">
                                <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">
                                    Description
                                </p>
                                <p className="mt-2 text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                                    {submission.description || "No description provided"}
                                </p>
                            </div>
                        </div>

                        {/* Distributor Information Card */}
                        <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 shadow-xl shadow-black/20">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-5">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                <span>Distributor Information</span>
                            </h2>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                    <p className="text-gray-500 text-xs">Business Name</p>
                                    <p className="font-semibold text-sm text-gray-200 mt-1">
                                        {submission.distributorName}
                                    </p>
                                </div>

                                <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                    <p className="text-gray-500 text-xs">Email</p>
                                    <p className="font-semibold text-sm text-gray-200 mt-1 truncate">
                                        {submission.distributorEmail}
                                    </p>
                                </div>

                                <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                    <p className="text-gray-500 text-xs">Distributor ID</p>
                                    <p className="font-semibold text-sm text-gray-200 mt-1 tabular-nums">
                                        #{submission.distributorId}
                                    </p>
                                </div>

                                <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                    <p className="text-gray-500 text-xs">Submitted At</p>
                                    <p className="font-semibold text-sm text-gray-200 mt-1">
                                        {new Date(submission.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tracklist & Artist Credits */}
                <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 md:p-8 mt-8 shadow-xl shadow-black/20">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-white">
                                Tracklist & Artist Credits
                            </h2>
                            <p className="text-gray-400 text-sm mt-1">
                                Verify track metadata and resolve all artist credits to Music Catalog entries.
                            </p>
                        </div>
                    </div>

                    {submission.tracks.length === 0 ? (
                        <p className="text-gray-400 text-sm">No tracks found.</p>
                    ) : (
                        <div className="space-y-6">
                            {submission.tracks.map((track) => (
                                <div
                                    key={track.trackId}
                                    className="bg-gray-950/80 border border-gray-800 rounded-2xl p-5 md:p-6"
                                >
                                    {/* Track Header */}
                                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-800/80">
                                        <div className="flex items-center gap-3.5">
                                            <span className="w-8 h-8 rounded-lg bg-gray-900 border border-gray-800 text-green-400 font-bold text-sm flex items-center justify-center tabular-nums">
                                                {track.trackNumber}
                                            </span>

                                            <div>
                                                <p className="font-bold text-base text-white">
                                                    {track.title}
                                                </p>
                                                <p className="text-gray-500 text-xs mt-0.5">
                                                    ISRC:{" "}
                                                    <span className="text-gray-400 font-mono">
                                                        {track.isrc || "Not provided"}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>

                                        <span className="px-3 py-1 rounded-full bg-gray-900 border border-gray-800 text-xs font-medium text-gray-300 tabular-nums">
                                            ⏱ {formatDuration(track.durationSeconds)}
                                        </span>
                                    </div>

                                    {/* Artist Credits Section */}
                                    <div className="mt-5">
                                        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
                                            Artist Credits
                                        </h3>

                                        {track.artistCredits.length === 0 ? (
                                            <p className="text-gray-500 text-sm">
                                                No artist credits provided.
                                            </p>
                                        ) : (
                                            <div className="space-y-3">
                                                {track.artistCredits.map((credit) => (
                                                    <div
                                                        key={credit.creditId}
                                                        className={`rounded-xl p-4 border transition ${
                                                            credit.resolved
                                                                ? "bg-gray-900/60 border-gray-800"
                                                                : "bg-yellow-500/5 border-yellow-500/20"
                                                        }`}
                                                    >
                                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-9 h-9 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-sm font-bold text-gray-300">
                                                                    {credit.artistName[0]?.toUpperCase() || "🎤"}
                                                                </div>
                                                                <div>
                                                                    <p className="font-semibold text-white">
                                                                        {credit.artistName}
                                                                    </p>
                                                                    <p className="text-gray-400 text-xs mt-0.5">
                                                                        {credit.role.replaceAll("_", " ")}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            {credit.resolved ? (
                                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-medium">
                                                                    <span>✓ Resolved</span>
                                                                    <span className="text-green-500/60">•</span>
                                                                    <span className="tabular-nums">
                                                                        ID #{credit.catalogPersonId}
                                                                    </span>
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs font-medium">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
                                                                    <span>Needs Resolution</span>
                                                                </span>
                                                            )}
                                                        </div>

                                                        {!credit.resolved && (
                                                            <div className="mt-4 pt-4 border-t border-gray-800/80">
                                                                <div className="flex flex-wrap gap-2">
                                                                    <input
                                                                        type="text"
                                                                        value={searchQueries[credit.creditId] || ""}
                                                                        onChange={(event) =>
                                                                            setSearchQueries((previous) => ({
                                                                                ...previous,
                                                                                [credit.creditId]: event.target.value,
                                                                            }))
                                                                        }
                                                                        placeholder="Search artist in Music Catalog..."
                                                                        className="flex-1 min-w-[200px] bg-gray-950 border border-gray-700 focus:border-green-400 outline-none rounded-xl px-4 py-2.5 text-sm text-white transition"
                                                                    />

                                                                    <button
                                                                        onClick={() => handleSearch(credit.creditId)}
                                                                        disabled={searchLoading === credit.creditId}
                                                                        className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
                                                                    >
                                                                        {searchLoading === credit.creditId
                                                                            ? "Searching..."
                                                                            : "Search Catalog"}
                                                                    </button>
                                                                </div>

                                                                {searchResults[credit.creditId]?.length > 0 && (
                                                                    <div className="mt-3 space-y-2">
                                                                        {searchResults[credit.creditId].map((person) => (
                                                                            <div
                                                                                key={person.id}
                                                                                className="flex flex-wrap justify-between items-center gap-3 bg-gray-950 border border-gray-700 hover:border-green-500/40 rounded-xl p-3.5 transition"
                                                                            >
                                                                                <div>
                                                                                    <p className="font-semibold text-sm text-white">
                                                                                        {person.name}
                                                                                    </p>
                                                                                    <p className="text-gray-500 text-xs mt-0.5 tabular-nums">
                                                                                        Catalog Person ID: #{person.id}
                                                                                    </p>
                                                                                </div>

                                                                                <button
                                                                                    onClick={() =>
                                                                                        handleResolveCredit(
                                                                                            track.trackId,
                                                                                            credit.creditId,
                                                                                            person.id
                                                                                        )
                                                                                    }
                                                                                    disabled={resolvingCredit === credit.creditId}
                                                                                    className="bg-green-500 hover:bg-green-400 disabled:opacity-50 text-gray-950 font-semibold px-4 py-2 rounded-lg text-xs transition"
                                                                                >
                                                                                    {resolvingCredit === credit.creditId
                                                                                        ? "Resolving..."
                                                                                        : "✓ Use this artist"}
                                                                                </button>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}

                                                                {searchResults[credit.creditId]?.length === 0 && (
                                                                    <div className="mt-3 bg-gray-950 border border-gray-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                                        <div>
                                                                            <p className="text-gray-400 text-xs">
                                                                                No matching artist found in Music Catalog.
                                                                            </p>
                                                                            <p className="text-gray-200 text-sm font-medium mt-1">
                                                                                Create{" "}
                                                                                <span className="text-green-400 font-semibold">
                                                                                    "{credit.artistName}"
                                                                                </span>{" "}
                                                                                as a new Catalog artist?
                                                                            </p>
                                                                        </div>

                                                                        <button
                                                                            onClick={() =>
                                                                                handleCreateAndResolveCredit(
                                                                                    track.trackId,
                                                                                    credit.creditId,
                                                                                    credit.artistName,
                                                                                    credit.role
                                                                                )
                                                                            }
                                                                            disabled={creatingCredit === credit.creditId}
                                                                            className="bg-green-500 hover:bg-green-400 disabled:opacity-50 text-gray-950 px-4 py-2.5 rounded-xl text-xs font-semibold shrink-0 transition"
                                                                        >
                                                                            {creatingCredit === credit.creditId
                                                                                ? "Creating Artist..."
                                                                                : "+ Create Artist & Resolve"}
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Publish Section */}
                {submission.status === "APPROVED" && (
                    <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 md:p-8 mt-8 shadow-xl shadow-black/20">
                        <h2 className="text-xl font-bold text-white mb-2">
                            Publish to Music Catalog
                        </h2>

                        {submission.publishedAt ? (
                            <div className="mt-4 bg-green-500/10 border border-green-500/30 rounded-xl p-5">
                                <p className="text-green-400 font-bold text-lg flex items-center gap-2">
                                    <span>✅</span>
                                    <span>Album Already Published</span>
                                </p>

                                <div className="flex flex-wrap gap-6 mt-3 text-sm text-gray-300">
                                    <p>
                                        <span className="text-gray-400">Catalog Album ID:</span>{" "}
                                        <span className="font-semibold text-white tabular-nums">
                                            #{submission.catalogAlbumId}
                                        </span>
                                    </p>

                                    <p>
                                        <span className="text-gray-400">Published At:</span>{" "}
                                        <span className="font-semibold text-white">
                                            {new Date(submission.publishedAt).toLocaleString()}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <>
                                <p className="text-gray-400 text-sm mb-5">
                                    All artist credits must be resolved before this album can be published live to listeners.
                                </p>

                                {!allCreditsResolved && (
                                    <div className="inline-flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs font-medium px-4 py-2.5 rounded-xl mb-5">
                                        <span>⚠️</span>
                                        <span>Some artist credits are still unresolved.</span>
                                    </div>
                                )}

                                <div>
                                    <button
                                        onClick={handlePublish}
                                        disabled={!allCreditsResolved || publishing}
                                        className="bg-green-500 hover:bg-green-400 disabled:opacity-40 disabled:cursor-not-allowed text-gray-950 px-6 py-3 rounded-xl font-bold shadow-lg shadow-green-500/10 transition"
                                    >
                                        {publishing ? "Publishing..." : "🚀 Publish Album"}
                                    </button>
                                </div>
                            </>
                        )}

                        {publishResult && (
                            <div className="mt-5 bg-green-500/10 border border-green-500/30 rounded-xl p-5">
                                <p className="text-green-400 font-bold">
                                    {publishResult.message}
                                </p>
                                <div className="flex flex-wrap gap-6 mt-2 text-sm text-gray-300">
                                    <p>
                                        Catalog Album ID:{" "}
                                        <span className="font-semibold text-white">
                                            #{publishResult.catalogAlbumId}
                                        </span>
                                    </p>
                                    <p>
                                        Published Tracks:{" "}
                                        <span className="font-semibold text-white">
                                            {publishResult.tracks.length}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Review Information */}
                {(submission.rejectionReason || submission.reviewedAt) && (
                    <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 mt-8 shadow-xl shadow-black/20">
                        <h2 className="text-lg font-bold text-white mb-4">
                            Review Information
                        </h2>

                        <div className="space-y-2 text-sm">
                            {submission.rejectionReason && (
                                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-300">
                                    <span className="font-semibold text-red-400">
                                        Rejection reason:
                                    </span>{" "}
                                    {submission.rejectionReason}
                                </div>
                            )}

                            {submission.reviewedByUserId && (
                                <p className="text-gray-400">
                                    Reviewed by Admin ID:{" "}
                                    <span className="text-gray-200 font-medium tabular-nums">
                                        #{submission.reviewedByUserId}
                                    </span>
                                </p>
                            )}

                            {submission.reviewedAt && (
                                <p className="text-gray-400">
                                    Reviewed at:{" "}
                                    <span className="text-gray-200 font-medium">
                                        {new Date(
                                            submission.reviewedAt
                                        ).toLocaleString()}
                                    </span>
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AlbumSubmissionDetailPage;