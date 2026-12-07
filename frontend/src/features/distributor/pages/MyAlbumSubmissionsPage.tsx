import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    getMyAlbumSubmissions,
    getAlbumSubmissionDetails,
    deleteAlbumSubmission,
} from "../services/album-submission.service";
import type { AlbumSubmissionResponse } from "../types/album-submission.types";

const withCacheBuster = (url: string, version: number) =>
    `${url}${url.includes("?") ? "&" : "?"}t=${version}`;

function MyAlbumSubmissionsPage() {
    const [submissions, setSubmissions] = useState<AlbumSubmissionResponse[]>([]);
    const [coverMap, setCoverMap] = useState<Record<number, string>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedSubmission, setSelectedSubmission] =
        useState<AlbumSubmissionResponse | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [activeFilter, setActiveFilter] = useState<
        "ALL" | "PENDING_REVIEW" | "APPROVED" | "REJECTED"
    >("ALL");

    useEffect(() => {
        const loadSubmissions = async () => {
            try {
                const data = await getMyAlbumSubmissions();
                setSubmissions(data);

                const version = Date.now();
                const covers: Record<number, string> = {};
                await Promise.all(
                    data.map(async (sub) => {
                        try {
                            const detail = await getAlbumSubmissionDetails(
                                sub.submissionId
                            );
                            if (detail.coverImageUrl) {
                                covers[sub.submissionId] = withCacheBuster(
                                    detail.coverImageUrl,
                                    version
                                );
                            }
                        } catch {
                            // Fallback icon will render if detail fetch fails
                        }
                    })
                );
                setCoverMap(covers);
            } catch (err: any) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load album submissions."
                );
            } finally {
                setLoading(false);
            }
        };

        loadSubmissions();
    }, []);

    const handleDeleteSubmission = async () => {
        if (!selectedSubmission) return;

        setDeleting(true);
        setDeleteError("");

        try {
            await deleteAlbumSubmission(selectedSubmission.submissionId);

            setSubmissions((previous) =>
                previous.filter(
                    (item) =>
                        item.submissionId !== selectedSubmission.submissionId
                )
            );

            setSelectedSubmission(null);
        } catch (err: any) {
            setDeleteError(
                err.response?.data?.message ||
                "Unable to delete this album submission."
            );
        } finally {
            setDeleting(false);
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

    const counts = {
        ALL: submissions.length,
        PENDING_REVIEW: submissions.filter(
            (s) => s.status === "PENDING_REVIEW"
        ).length,
        APPROVED: submissions.filter((s) => s.status === "APPROVED").length,
        REJECTED: submissions.filter((s) => s.status === "REJECTED").length,
    };

    const filteredSubmissions =
        activeFilter === "ALL"
            ? submissions
            : submissions.filter((s) => s.status === activeFilter);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm tracking-wide">
                    Loading your submissions...
                </p>
            </div>
        );
    }

    return (
        <div className="h-screen overflow-y-auto bg-gray-950 text-white p-6 md:p-10 !pb-48 relative overflow-x-hidden">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-6xl mx-auto relative z-10">
                {/* Back Navigation */}
                <Link
                    to="/distributor/dashboard"
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-6 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">
                        ←
                    </span>
                    <span>Back to Dashboard</span>
                </Link>

                {/* Page Header & CTA */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-8 border-b border-gray-800/80">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            <span>💿 Catalog Releases</span>
                        </div>

                        <h1 className="text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                            My Album Submissions
                        </h1>

                        <p className="text-gray-400 mt-2 text-sm md:text-base">
                            Track review progress, edit metadata, or manage your submitted releases.
                        </p>
                    </div>

                    <Link
                        to="/distributor/albums/new"
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transition-all duration-200 self-start md:self-auto"
                    >
                        <span>+ Submit New Album</span>
                    </Link>
                </div>

                {/* Stats Summary Bar */}
                {submissions.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
                        <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-xl px-4 py-3.5">
                            <p className="text-xs text-gray-400">Total Releases</p>
                            <p className="text-2xl font-bold text-white mt-0.5 tabular-nums">
                                {counts.ALL}
                            </p>
                        </div>

                        <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-xl px-4 py-3.5">
                            <p className="text-xs text-gray-400">Pending Review</p>
                            <p className="text-2xl font-bold text-yellow-400 mt-0.5 tabular-nums">
                                {counts.PENDING_REVIEW}
                            </p>
                        </div>

                        <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-xl px-4 py-3.5">
                            <p className="text-xs text-gray-400">Approved</p>
                            <p className="text-2xl font-bold text-green-400 mt-0.5 tabular-nums">
                                {counts.APPROVED}
                            </p>
                        </div>

                        <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-xl px-4 py-3.5">
                            <p className="text-xs text-gray-400">Rejected</p>
                            <p className="text-2xl font-bold text-red-400 mt-0.5 tabular-nums">
                                {counts.REJECTED}
                            </p>
                        </div>
                    </div>
                )}

                {/* Filter Tabs */}
                {submissions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 mb-6 pb-4 border-b border-gray-800/80">
                        {(
                            [
                                { key: "ALL", label: "All Releases" },
                                { key: "PENDING_REVIEW", label: "Pending Review" },
                                { key: "APPROVED", label: "Approved" },
                                { key: "REJECTED", label: "Rejected" },
                            ] as const
                        ).map((tab) => {
                            const isActive = activeFilter === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveFilter(tab.key)}
                                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition flex items-center gap-2 ${
                                        isActive
                                            ? "bg-green-400 text-gray-950 font-semibold shadow-lg shadow-green-500/10"
                                            : "bg-gray-900/80 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-800"
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-xs tabular-nums ${
                                            isActive
                                                ? "bg-gray-950/20 text-gray-950"
                                                : "bg-gray-800 text-gray-400"
                                        }`}
                                    >
                                        {counts[tab.key]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Error Alert */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6 flex items-start gap-3">
                        <span className="text-lg leading-none">⚠️</span>
                        <p className="text-sm font-medium">{error}</p>
                    </div>
                )}

                {/* Empty States */}
                {!error && submissions.length === 0 ? (
                    <div className="bg-gray-900/70 backdrop-blur-md border border-gray-800 rounded-3xl p-12 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500/20 to-gray-800 border border-white/10 flex items-center justify-center text-3xl mx-auto mb-4">
                            🎵
                        </div>
                        <h2 className="text-xl font-bold text-white">
                            No submissions yet
                        </h2>
                        <p className="text-gray-400 text-sm mt-2 max-w-md mx-auto">
                            Your submitted albums and release statuses will appear here once you upload your first project.
                        </p>
                        <Link
                            to="/distributor/albums/new"
                            className="inline-flex items-center gap-2 mt-6 bg-green-400 hover:bg-green-300 text-gray-950 font-bold px-6 py-3 rounded-xl transition"
                        >
                            <span>+ Create First Submission</span>
                        </Link>
                    </div>
                ) : (
                    !error &&
                    filteredSubmissions.length === 0 && (
                        <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-10 text-center">
                            <p className="text-gray-300 font-semibold">
                                No releases match this filter
                            </p>
                            <p className="text-gray-500 text-sm mt-1">
                                You don't have any albums with status "
                                {activeFilter.replaceAll("_", " ")}".
                            </p>
                        </div>
                    )
                )}

                {/* Submissions List */}
                <div className="space-y-4">
                    {filteredSubmissions.map((submission) => {
                        const coverUrl = coverMap[submission.submissionId];

                        return (
                            <div
                                key={submission.submissionId}
                                className="group bg-gray-900/80 hover:bg-gray-900 backdrop-blur-md border border-gray-800 hover:border-gray-700 rounded-2xl p-6 transition-all duration-200 shadow-xl shadow-black/20"
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                    {/* Left Album Info */}
                                    <div className="flex items-start gap-4 min-w-0">
                                        {coverUrl ? (
                                            <img
                                                src={coverUrl}
                                                alt={submission.albumTitle}
                                                className="w-14 h-14 shrink-0 rounded-2xl object-cover border border-white/10 shadow-md group-hover:scale-105 transition-transform duration-200"
                                            />
                                        ) : (
                                            <div className="w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br from-green-500/20 via-emerald-500/10 to-gray-800 border border-white/10 flex items-center justify-center text-2xl">
                                                💿
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-3">
                                                <h2 className="text-xl font-bold text-white truncate group-hover:text-green-400 transition">
                                                    {submission.albumTitle}
                                                </h2>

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
                                            </div>

                                            {/* Metadata Pills */}
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-3 text-xs sm:text-sm text-gray-400">
                                                <span className="inline-flex items-center gap-1.5 bg-gray-950/70 border border-gray-800 px-2.5 py-1 rounded-md">
                                                    <span className="text-gray-500">ID</span>
                                                    <span className="text-gray-200 font-medium tabular-nums">
                                                        #{submission.submissionId}
                                                    </span>
                                                </span>

                                                <span className="inline-flex items-center gap-1.5 bg-gray-950/70 border border-gray-800 px-2.5 py-1 rounded-md">
                                                    <span className="text-gray-500">Tracks</span>
                                                    <span className="text-gray-200 font-medium tabular-nums">
                                                        {submission.totalTracks}
                                                    </span>
                                                </span>

                                                <span className="text-gray-500">
                                                    Submitted{" "}
                                                    {new Date(
                                                        submission.createdAt
                                                    ).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Action Buttons */}
                                    <div className="flex flex-wrap items-center gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-gray-800/80 shrink-0">
                                        <Link
                                            to={`/distributor/albums/${submission.submissionId}/edit`}
                                            className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-green-400/50 text-white hover:text-green-400 text-sm font-semibold px-5 py-2.5 rounded-xl transition"
                                        >
                                            <span>✏️ Update Album</span>
                                        </Link>

                                        <button
                                            onClick={() => {
                                                setSelectedSubmission(submission);
                                                setDeleteError("");
                                            }}
                                            className="inline-flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 text-red-400 text-sm font-semibold px-5 py-2.5 rounded-xl transition"
                                        >
                                            <span>🗑 Delete</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Delete Confirmation Modal */}
                {selectedSubmission && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
                        <div className="w-full max-w-md bg-gray-900/95 border border-gray-800 rounded-3xl p-7 shadow-2xl">
                            <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-2xl mb-4">
                                🗑️
                            </div>

                            <h2 className="text-xl font-bold text-white">
                                Delete Album Submission?
                            </h2>

                            <p className="text-gray-300 text-sm mt-3 leading-relaxed">
                                Are you sure you want to delete{" "}
                                <span className="font-bold text-white">
                                    "{selectedSubmission.albumTitle}"
                                </span>
                                ?
                            </p>

                            <div className="mt-4 bg-red-500/10 border border-red-500/20 rounded-xl p-3.5 text-red-300 text-xs leading-relaxed">
                                This action cannot be undone. All tracks and artist credits
                                belonging to this submission will also be permanently deleted.
                            </div>

                            {deleteError && (
                                <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-xs">
                                    {deleteError}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    onClick={() => {
                                        setSelectedSubmission(null);
                                        setDeleteError("");
                                    }}
                                    disabled={deleting}
                                    className="px-5 py-2.5 rounded-xl border border-gray-700 hover:bg-gray-800 text-gray-300 text-sm font-medium disabled:opacity-50 transition"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={handleDeleteSubmission}
                                    disabled={deleting}
                                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold disabled:opacity-50 shadow-lg shadow-red-600/20 transition"
                                >
                                    {deleting ? "Deleting..." : "Delete Album"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default MyAlbumSubmissionsPage;