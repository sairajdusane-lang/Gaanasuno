import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    getAllAlbumSubmissions,
    getAlbumSubmissionDetails,
    reviewAlbumSubmission,
    type AdminAlbumSubmission,
} from "../services/admin.service";

const withCacheBuster = (url: string, version: number) =>
    `${url}${url.includes("?") ? "&" : "?"}t=${version}`;

function AdminAlbumSubmissionsPage() {
    const navigate = useNavigate();
    const [submissions, setSubmissions] = useState<AdminAlbumSubmission[]>([]);
    const [coverMap, setCoverMap] = useState<Record<number, string>>({});
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [messageStatus, setMessageStatus] = useState<
        "PENDING_REVIEW" | "APPROVED" | "REJECTED" | null
    >(null);
    const [activeFilter, setActiveFilter] = useState<
        "ALL" | "PENDING_REVIEW" | "APPROVED" | "REJECTED"
    >("ALL");

    const loadSubmissions = async () => {
        try {
            setError("");
            const data = await getAllAlbumSubmissions();
            setSubmissions(data);

            const version = Date.now();
            const covers: Record<number, string> = {};
            await Promise.all(
                data.map(async (sub: AdminAlbumSubmission & { coverImageUrl?: string | null }) => {
                    if (sub.coverImageUrl) {
                        covers[sub.submissionId] = withCacheBuster(
                            sub.coverImageUrl,
                            version
                        );
                        return;
                    }
                    try {
                        const detail = await getAlbumSubmissionDetails(sub.submissionId);
                        if (detail.coverImageUrl) {
                            covers[sub.submissionId] = withCacheBuster(
                                detail.coverImageUrl,
                                version
                            );
                        }
                    } catch {
                        // Fallback icon will be shown if detail fetch fails
                    }
                })
            );
            setCoverMap(covers);
        } catch {
            setError("Unable to load album submissions.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSubmissions();
    }, []);

    const handleReview = async (
        submission: AdminAlbumSubmission,
        decision: "APPROVE" | "REJECT"
    ) => {
        let rejectionReason: string | null = null;

        if (decision === "REJECT") {
            rejectionReason =
                window.prompt("Enter the rejection reason:")?.trim() || null;

            if (!rejectionReason) return;
        }

        try {
            setProcessingId(submission.submissionId);
            setError("");
            setMessage("");
            setMessageStatus(null);

            const response = await reviewAlbumSubmission(
                submission.submissionId,
                { decision, rejectionReason }
            );

            setMessage(response.message);
            setMessageStatus(response.status);
            await loadSubmissions();
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                    "Unable to review this submission."
                );
            } else {
                setError("Something went wrong.");
            }
        } finally {
            setProcessingId(null);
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
        PENDING_REVIEW: submissions.filter((s) => s.status === "PENDING_REVIEW").length,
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
                    Loading album submissions...
                </p>
            </div>
        );
    }

    return (
        <div className="h-screen overflow-y-auto bg-gray-950 text-white p-6 md:p-10 !pb-48 relative">
            {/* Subtle Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-green-500/5 rounded-full blur-3xl" />
                <div className="absolute top-1/3 -left-40 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Top Navigation & Header */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate("/admin")}
                        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-6 group"
                    >
                        <span className="group-hover:-translate-x-1 transition-transform">
                            ←
                        </span>
                        <span>Back to Dashboard</span>
                    </button>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-wider mb-3">
                                <span>Admin Moderation</span>
                            </div>
                            <h1 className="text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                                Album Submissions
                            </h1>
                            <p className="text-gray-400 mt-2 text-sm md:text-base">
                                Review, verify, and publish albums submitted by distributors.
                            </p>
                        </div>

                        {/* Quick Summary Stats */}
                        <div className="grid grid-cols-3 gap-3 sm:gap-4">
                            <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-xl px-4 py-3">
                                <p className="text-xs text-gray-400">Pending</p>
                                <p className="text-xl font-bold text-yellow-400 mt-0.5 tabular-nums">
                                    {counts.PENDING_REVIEW}
                                </p>
                            </div>
                            <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-xl px-4 py-3">
                                <p className="text-xs text-gray-400">Approved</p>
                                <p className="text-xl font-bold text-green-400 mt-0.5 tabular-nums">
                                    {counts.APPROVED}
                                </p>
                            </div>
                            <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-xl px-4 py-3">
                                <p className="text-xs text-gray-400">Rejected</p>
                                <p className="text-xl font-bold text-red-400 mt-0.5 tabular-nums">
                                    {counts.REJECTED}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-gray-800/80 pb-4">
                    {(
                        [
                            { key: "ALL", label: "All Submissions" },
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

                {/* Error Alert */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6 flex items-start gap-3">
                        <span className="text-lg leading-none">⚠️</span>
                        <p className="text-sm font-medium">{error}</p>
                    </div>
                )}

                {/* Review Feedback Banner */}
                {message && (
                    <div
                        className={`p-5 rounded-xl mb-6 border backdrop-blur-md transition-all ${
                            messageStatus === "PENDING_REVIEW"
                                ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-300"
                                : messageStatus === "APPROVED"
                                ? "bg-green-500/10 border-green-500/30 text-green-300"
                                : "bg-gray-800/80 border-gray-700 text-gray-200"
                        }`}
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="font-semibold text-base flex items-center gap-2">
                                    <span>
                                        {messageStatus === "PENDING_REVIEW"
                                            ? "⏳ Manual Artist Resolution Required"
                                            : messageStatus === "APPROVED"
                                            ? "✅ Album Approved Successfully"
                                            : "ℹ️ Review Completed"}
                                    </span>
                                </p>

                                <p className="mt-1.5 text-sm opacity-90">
                                    {message}
                                </p>

                                {messageStatus === "PENDING_REVIEW" && (
                                    <p className="mt-2 text-xs opacity-75">
                                        Open the album details, resolve the remaining artist credits,
                                        and click Approve again.
                                    </p>
                                )}
                            </div>

                            <button
                                onClick={() => {
                                    setMessage("");
                                    setMessageStatus(null);
                                }}
                                className="text-xs opacity-60 hover:opacity-100 px-2 py-1"
                                title="Dismiss"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}

                {/* Empty State */}
                {filteredSubmissions.length === 0 ? (
                    <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-12 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-gray-800/80 border border-gray-700/50 flex items-center justify-center text-2xl mx-auto mb-4">
                            💿
                        </div>
                        <h3 className="text-lg font-semibold text-white">
                            No album submissions found
                        </h3>
                        <p className="text-gray-400 text-sm mt-1">
                            {activeFilter === "ALL"
                                ? "When distributors submit albums for review, they will appear here."
                                : `There are currently no submissions with status "${activeFilter.replaceAll("_", " ")}".`}
                        </p>
                    </div>
                ) : (
                    /* Submissions List */
                    <div className="grid grid-cols-1 gap-4">
                        {filteredSubmissions.map((submission) => {
                            const isProcessing =
                                processingId === submission.submissionId;
                            const coverUrl = coverMap[submission.submissionId];

                            return (
                                <div
                                    key={submission.submissionId}
                                    className="group bg-gray-900/80 hover:bg-gray-900 backdrop-blur-md border border-gray-800 hover:border-gray-700 rounded-2xl p-6 transition-all duration-200 shadow-lg shadow-black/20"
                                >
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                        {/* Left Info Block */}
                                        <div className="flex items-start gap-4 min-w-0">
                                            {coverUrl ? (
                                                <img
                                                    src={coverUrl}
                                                    alt={submission.albumTitle}
                                                    className="w-14 h-14 shrink-0 rounded-xl object-cover border border-white/10 shadow-md group-hover:scale-105 transition-transform duration-200"
                                                />
                                            ) : (
                                                <div className="w-14 h-14 shrink-0 rounded-xl bg-gradient-to-br from-green-500/20 via-emerald-500/10 to-gray-800 border border-white/10 flex items-center justify-center text-2xl">
                                                    🎵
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
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-xs sm:text-sm text-gray-400">
                                                    <span className="inline-flex items-center gap-1.5 bg-gray-950/60 border border-gray-800 px-2.5 py-1 rounded-md">
                                                        <span className="text-gray-500">Submission</span>
                                                        <span className="text-gray-200 font-medium tabular-nums">
                                                            #{submission.submissionId}
                                                        </span>
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5 bg-gray-950/60 border border-gray-800 px-2.5 py-1 rounded-md">
                                                        <span className="text-gray-500">Distributor</span>
                                                        <span className="text-gray-200 font-medium tabular-nums">
                                                            #{submission.distributorId}
                                                        </span>
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5 bg-gray-950/60 border border-gray-800 px-2.5 py-1 rounded-md">
                                                        <span className="text-gray-500">Tracks</span>
                                                        <span className="text-gray-200 font-medium tabular-nums">
                                                            {submission.totalTracks}
                                                        </span>
                                                    </span>

                                                    <span className="text-gray-500">
                                                        Submitted{" "}
                                                        {new Date(
                                                            submission.createdAt
                                                        ).toLocaleString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Action Controls */}
                                        <div className="flex flex-wrap items-center gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-gray-800/80 shrink-0">
                                            <button
                                                onClick={() =>
                                                    navigate(
                                                        `/admin/album-submissions/${submission.submissionId}`
                                                    )
                                                }
                                                className="bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition"
                                            >
                                                View Details →
                                            </button>

                                            {submission.status === "PENDING_REVIEW" && (
                                                <>
                                                    <button
                                                        disabled={isProcessing}
                                                        onClick={() =>
                                                            handleReview(submission, "APPROVE")
                                                        }
                                                        className="bg-green-500 hover:bg-green-400 disabled:opacity-50 text-gray-950 text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-green-500/10 transition"
                                                    >
                                                        {isProcessing
                                                            ? "Processing..."
                                                            : "✓ Approve"}
                                                    </button>

                                                    <button
                                                        disabled={isProcessing}
                                                        onClick={() =>
                                                            handleReview(submission, "REJECT")
                                                        }
                                                        className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 disabled:opacity-50 text-red-400 text-sm font-semibold px-5 py-2.5 rounded-xl transition"
                                                    >
                                                        ✕ Reject
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminAlbumSubmissionsPage;