import { useEffect, useState } from "react";
import axios from "axios";
import {
    getAllDistributors,
    reviewDistributor,
    type DistributorApplication,
} from "../services/admin.service";

function DistributorApplicationsPage() {
    const [distributors, setDistributors] = useState<DistributorApplication[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [activeFilter, setActiveFilter] = useState<
        "ALL" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "SUSPENDED"
    >("ALL");

    const loadDistributors = async () => {
        try {
            setError("");
            const data = await getAllDistributors();
            setDistributors(data);
        } catch {
            setError("Unable to load distributor applications.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDistributors();
    }, []);

    const handleReview = async (
        distributor: DistributorApplication,
        decision: "APPROVE" | "REJECT"
    ) => {
        let rejectionReason: string | null = null;

        if (decision === "REJECT") {
            rejectionReason =
                window.prompt("Enter the rejection reason:")?.trim() || null;

            if (!rejectionReason) {
                return;
            }
        }

        try {
            setProcessingId(distributor.id);
            setError("");
            setMessage("");

            const response = await reviewDistributor(distributor.id, {
                decision,
                rejectionReason,
            });

            setMessage(response.message);
            await loadDistributors();
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                    "Unable to review this application."
                );
            } else {
                setError("Something went wrong.");
            }
        } finally {
            setProcessingId(null);
        }
    };

    const statusBadgeStyle: Record<string, string> = {
        PENDING_APPROVAL:
            "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
        APPROVED:
            "bg-green-500/10 text-green-400 border-green-500/30",
        REJECTED:
            "bg-red-500/10 text-red-400 border-red-500/30",
        SUSPENDED:
            "bg-gray-500/10 text-gray-400 border-gray-500/30",
    };

    const statusDotStyle: Record<string, string> = {
        PENDING_APPROVAL: "bg-yellow-400 animate-pulse",
        APPROVED: "bg-green-400",
        REJECTED: "bg-red-400",
        SUSPENDED: "bg-gray-400",
    };

    const counts = {
        ALL: distributors.length,
        PENDING_APPROVAL: distributors.filter(
            (d) => d.status === "PENDING_APPROVAL"
        ).length,
        APPROVED: distributors.filter((d) => d.status === "APPROVED").length,
        REJECTED: distributors.filter((d) => d.status === "REJECTED").length,
        SUSPENDED: distributors.filter((d) => d.status === "SUSPENDED").length,
    };

    const filteredDistributors =
        activeFilter === "ALL"
            ? distributors
            : distributors.filter((d) => d.status === activeFilter);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm tracking-wide">
                    Loading distributor applications...
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white p-6 md:p-10 pb-24 relative overflow-x-hidden">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Back Navigation */}
                <button
                    onClick={() => window.history.back()}
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-6 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">
                        ←
                    </span>
                    <span>Back</span>
                </button>

                {/* Header & Summary Stats */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            <span>Partner Onboarding</span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                            Distributor Applications
                        </h1>
                        <p className="text-gray-400 mt-2 text-sm md:text-base">
                            Review, verify, and manage distributor registrations across the platform.
                        </p>
                    </div>

                    {/* Quick Summary Stats */}
                    <div className="grid grid-cols-3 gap-3 sm:gap-4">
                        <div className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-xl px-4 py-3">
                            <p className="text-xs text-gray-400">Pending</p>
                            <p className="text-xl font-bold text-yellow-400 mt-0.5 tabular-nums">
                                {counts.PENDING_APPROVAL}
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

                {/* Filter Tabs */}
                <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-gray-800/80 pb-4">
                    {(
                        [
                            { key: "ALL", label: "All Applications" },
                            { key: "PENDING_APPROVAL", label: "Pending Approval" },
                            { key: "APPROVED", label: "Approved" },
                            { key: "REJECTED", label: "Rejected" },
                            { key: "SUSPENDED", label: "Suspended" },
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

                {/* Alerts */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6 flex items-start gap-3">
                        <span className="text-lg leading-none">⚠️</span>
                        <p className="text-sm font-medium">{error}</p>
                    </div>
                )}

                {message && (
                    <div className="bg-green-500/10 border border-green-500/30 text-green-300 p-4 rounded-xl mb-6 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span className="text-lg leading-none">✅</span>
                            <p className="text-sm font-medium">{message}</p>
                        </div>
                        <button
                            onClick={() => setMessage("")}
                            className="text-xs opacity-60 hover:opacity-100 px-2 py-1"
                            title="Dismiss"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {filteredDistributors.length === 0 ? (
                    <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-12 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-gray-800/80 border border-gray-700/50 flex items-center justify-center text-2xl mx-auto mb-4">
                            🏢
                        </div>
                        <h3 className="text-lg font-semibold text-white">
                            No distributor applications found
                        </h3>
                        <p className="text-gray-400 text-sm mt-1">
                            {activeFilter === "ALL"
                                ? "When artists or labels apply to become distributors, their applications will appear here."
                                : `There are currently no applications with status "${activeFilter.replaceAll("_", " ")}".`}
                        </p>
                    </div>
                ) : (
                    /* Applications List */
                    <div className="space-y-5">
                        {filteredDistributors.map((distributor) => {
                            const isProcessing =
                                processingId === distributor.id;

                            return (
                                <div
                                    key={distributor.id}
                                    className="group bg-gray-900/80 hover:bg-gray-900 backdrop-blur-md border border-gray-800 hover:border-gray-700 rounded-2xl p-6 md:p-7 transition-all duration-200 shadow-xl shadow-black/20"
                                >
                                    {/* Card Top Header */}
                                    <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-gray-800/80">
                                        <div className="flex items-center gap-4 min-w-0">
                                            <div className="w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br from-green-500/20 via-emerald-500/10 to-gray-800 border border-white/10 flex items-center justify-center text-xl font-bold text-green-400">
                                                {distributor.businessName[0]?.toUpperCase() || "🏢"}
                                            </div>

                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <h2 className="text-xl font-bold text-white truncate group-hover:text-green-400 transition">
                                                        {distributor.businessName}
                                                    </h2>

                                                    <span className="px-2.5 py-0.5 rounded-md bg-gray-800 border border-gray-700 text-xs font-medium text-gray-300">
                                                        {distributor.distributorType.replaceAll("_", " ")}
                                                    </span>
                                                </div>

                                                <p className="text-xs text-gray-500 mt-1 tabular-nums">
                                                    Application ID #{distributor.id}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                                                statusBadgeStyle[distributor.status] ||
                                                "bg-gray-800 text-gray-300 border-gray-700"
                                            }`}
                                        >
                                            <span
                                                className={`w-1.5 h-1.5 rounded-full ${
                                                    statusDotStyle[distributor.status] ||
                                                    "bg-gray-400"
                                                }`}
                                            />
                                            {distributor.status.replaceAll("_", " ")}
                                        </span>
                                    </div>

                                    {/* Details Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
                                        <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                            <p className="text-xs text-gray-500">Contact Person</p>
                                            <p className="text-sm font-medium text-white mt-1 truncate">
                                                {distributor.contactPersonName}
                                            </p>
                                        </div>

                                        <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                            <p className="text-xs text-gray-500">Email Address</p>
                                            <p className="text-sm font-medium text-white mt-1 truncate">
                                                {distributor.contactEmail}
                                            </p>
                                        </div>

                                        <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                            <p className="text-xs text-gray-500">Phone Number</p>
                                            <p className="text-sm font-medium text-white mt-1 truncate">
                                                {distributor.contactPhone}
                                            </p>
                                        </div>

                                        <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                            <p className="text-xs text-gray-500">Country</p>
                                            <p className="text-sm font-medium text-white mt-1 truncate">
                                                {distributor.country}
                                            </p>
                                        </div>

                                        <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                            <p className="text-xs text-gray-500">Address</p>
                                            <p className="text-sm font-medium text-white mt-1 truncate">
                                                {distributor.address || "Not provided"}
                                            </p>
                                        </div>

                                        <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                            <p className="text-xs text-gray-500">Website</p>
                                            {distributor.websiteUrl ? (
                                                <a
                                                    href={distributor.websiteUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-sm font-medium text-green-400 hover:text-green-300 underline underline-offset-2 mt-1 block truncate"
                                                >
                                                    {distributor.websiteUrl}
                                                </a>
                                            ) : (
                                                <p className="text-sm font-medium text-gray-400 mt-1">
                                                    Not provided
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Rejection Reason Callout */}
                                    {distributor.rejectionReason && (
                                        <div className="mt-5 bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-sm text-red-300">
                                            <span className="font-semibold text-red-400">
                                                Rejection reason:
                                            </span>{" "}
                                            {distributor.rejectionReason}
                                        </div>
                                    )}

                                    {/* Action Buttons */}
                                    {distributor.status === "PENDING_APPROVAL" && (
                                        <div className="flex flex-wrap items-center gap-3 mt-6 pt-5 border-t border-gray-800/80">
                                            <button
                                                disabled={isProcessing}
                                                onClick={() =>
                                                    handleReview(distributor, "APPROVE")
                                                }
                                                className="bg-green-500 hover:bg-green-400 disabled:opacity-50 text-gray-950 text-sm font-semibold px-6 py-2.5 rounded-xl shadow-md shadow-green-500/10 transition"
                                            >
                                                {isProcessing
                                                    ? "Processing..."
                                                    : "✓ Approve Application"}
                                            </button>

                                            <button
                                                disabled={isProcessing}
                                                onClick={() =>
                                                    handleReview(distributor, "REJECT")
                                                }
                                                className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 disabled:opacity-50 text-red-400 text-sm font-semibold px-6 py-2.5 rounded-xl transition"
                                            >
                                                ✕ Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default DistributorApplicationsPage;