import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import type { DistributorProfile } from "../types/distributor.types";
import { getMyDistributorProfile } from "../services/dsitributor.service";

function DistributorDashboardPage() {
    const [profile, setProfile] = useState<DistributorProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const data = await getMyDistributorProfile();
                setProfile(data);
            } catch (err: any) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load distributor profile."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm tracking-wide">
                    Loading distributor dashboard...
                </p>
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center px-4 relative overflow-hidden">
                <div className="pointer-events-none fixed inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl" />
                    <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
                </div>

                <div className="max-w-md w-full bg-gray-900/80 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 text-center relative z-10 shadow-2xl">
                    <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-2xl mx-auto mb-4">
                        🎤
                    </div>

                    <h2 className="text-xl font-bold text-white mb-2">
                        Distributor Profile Unavailable
                    </h2>

                    <p className="text-red-400 text-sm mb-6">
                        {error || "Profile not found."}
                    </p>

                    <div className="space-y-3">
                        <Link
                            to="/distributor/register"
                            className="block w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 font-bold py-3 rounded-xl shadow-lg shadow-green-500/10 transition"
                        >
                            Register as Distributor →
                        </Link>

                        <button
                            onClick={() => navigate("/home")}
                            className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white font-medium py-3 rounded-xl transition"
                        >
                            Switch to Listener Portal
                        </button>
                    </div>
                </div>
            </div>
        );
    }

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

    const statusTextStyle: Record<string, string> = {
        PENDING_APPROVAL: "text-yellow-400",
        APPROVED: "text-green-400",
        REJECTED: "text-red-400",
        SUSPENDED: "text-gray-400",
    };

    return (
        <div className="min-h-screen bg-gray-950 text-white p-6 md:p-10 pb-24 relative overflow-x-hidden">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl" />
                <div className="absolute bottom-0 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-6xl mx-auto relative z-10">
                {/* Top Header Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 mb-8 border-b border-gray-800/80">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            <span>🎙️ Distributor Studio</span>
                        </div>

                        <h1 className="text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                            Distributor Dashboard
                        </h1>

                        <p className="text-gray-400 mt-2 text-sm md:text-base">
                            Welcome back,{" "}
                            <span className="text-white font-semibold">
                                {profile.businessName}
                            </span>
                        </p>
                    </div>

                    <button
                        onClick={() => navigate("/home")}
                        className="inline-flex items-center gap-2.5 bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-green-500/40 text-white px-5 py-3 rounded-xl font-semibold text-sm transition self-start sm:self-auto shadow-lg shadow-black/20"
                    >
                        <span>🎵</span>
                        <span>Switch to Listener Portal</span>
                    </button>
                </div>

                {/* Main Grid: Profile Details & Account Status */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Distributor Details Card */}
                    <div className="lg:col-span-7 bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 md:p-7 shadow-xl shadow-black/20">
                        <div className="flex items-center gap-3.5 pb-5 mb-5 border-b border-gray-800/80">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-500/20 via-emerald-500/10 to-gray-800 border border-white/10 flex items-center justify-center text-xl font-bold text-green-400 shrink-0">
                                {profile.businessName[0]?.toUpperCase() || "🏢"}
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-white">
                                    Distributor Details
                                </h2>
                                <p className="text-xs text-gray-400 mt-0.5">
                                    Registered label & contact metadata
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                <p className="text-xs text-gray-500">Business Name</p>
                                <p className="text-sm font-semibold text-white mt-1 truncate">
                                    {profile.businessName}
                                </p>
                            </div>

                            <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                <p className="text-xs text-gray-500">Distributor Type</p>
                                <p className="text-sm font-semibold text-white mt-1">
                                    {profile.distributorType.replaceAll("_", " ")}
                                </p>
                            </div>

                            <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                <p className="text-xs text-gray-500">Contact Person</p>
                                <p className="text-sm font-semibold text-white mt-1 truncate">
                                    {profile.contactPersonName}
                                </p>
                            </div>

                            <div className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                <p className="text-xs text-gray-500">Country</p>
                                <p className="text-sm font-semibold text-white mt-1 truncate">
                                    {profile.country}
                                </p>
                            </div>

                            <div className="sm:col-span-2 bg-gray-950/60 border border-gray-800/80 rounded-xl p-3.5">
                                <p className="text-xs text-gray-500">Contact Email</p>
                                <p className="text-sm font-semibold text-white mt-1 truncate">
                                    {profile.contactEmail}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Application Status Card */}
                    <div className="lg:col-span-5 bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-6 md:p-7 shadow-xl shadow-black/20 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between pb-5 mb-5 border-b border-gray-800/80">
                                <div>
                                    <h2 className="text-lg font-bold text-white">
                                        Application Status
                                    </h2>
                                    <p className="text-xs text-gray-400 mt-0.5">
                                        Verification & publishing access
                                    </p>
                                </div>

                                <span
                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                                        statusBadgeStyle[profile.status] ||
                                        "bg-gray-800 text-gray-300 border-gray-700"
                                    }`}
                                >
                                    <span
                                        className={`w-1.5 h-1.5 rounded-full ${
                                            statusDotStyle[profile.status] ||
                                            "bg-gray-400"
                                        }`}
                                    />
                                    {profile.status.replaceAll("_", " ")}
                                </span>
                            </div>

                            <div className="bg-gray-950/60 border border-gray-800/80 rounded-2xl p-5">
                                <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1.5">
                                    Current Standing
                                </p>
                                <p
                                    className={`text-2xl md:text-3xl font-extrabold tracking-tight ${
                                        statusTextStyle[profile.status] || "text-white"
                                    }`}
                                >
                                    {profile.status.replaceAll("_", " ")}
                                </p>

                                {profile.status === "PENDING_APPROVAL" && (
                                    <p className="text-gray-400 text-sm mt-3 leading-relaxed">
                                        Your application is currently under review by the GaanaSuno admin team. You will unlock album publishing once approved.
                                    </p>
                                )}

                                {profile.status === "REJECTED" && (
                                    <div className="mt-4 bg-red-500/10 border border-red-500/20 rounded-xl p-3.5 text-sm text-red-300">
                                        <span className="font-semibold text-red-400">
                                            Reason:
                                        </span>{" "}
                                        {profile.rejectionReason || "No reason provided."}
                                    </div>
                                )}

                                {profile.status === "APPROVED" && (
                                    <p className="text-gray-400 text-sm mt-3 leading-relaxed">
                                        Your distributor account is verified and active. You can now submit albums and tracks to the global catalog.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-500">
                            <span>GaanaSuno Partner Program</span>
                            <span className="text-gray-400 font-medium">
                                {profile.status === "APPROVED"
                                    ? "Full Access Enabled"
                                    : "Restricted Access"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Music Distribution Action Hub (Approved Only) */}
                {profile.status === "APPROVED" && (
                    <div className="mt-8 relative overflow-hidden bg-gradient-to-r from-green-950/60 via-gray-900/90 to-gray-900/90 backdrop-blur-md border border-green-500/25 rounded-2xl p-6 md:p-8 shadow-xl shadow-black/20">
                        <div className="absolute -right-10 -bottom-12 text-[140px] opacity-5 pointer-events-none select-none">
                            💿
                        </div>

                        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                            <div className="max-w-xl">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-400/10 border border-green-400/20 text-green-400 text-xs font-semibold uppercase tracking-wider mb-3">
                                    <span>Release Management</span>
                                </div>

                                <h2 className="text-2xl font-bold text-white">
                                    Music Distribution
                                </h2>

                                <p className="text-gray-300 text-sm md:text-base mt-2 leading-relaxed">
                                    Upload new releases with master audio tracks and artist credits, or monitor the review status of your existing catalog.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 shrink-0">
                                <Link
                                    to="/distributor/albums/new"
                                    className="inline-flex items-center gap-2 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-green-500/20 transition"
                                >
                                    <span>+ Submit New Album</span>
                                </Link>

                                <Link
                                    to="/distributor/albums"
                                    className="inline-flex items-center gap-2 bg-gray-800/90 hover:bg-gray-700 border border-gray-700 text-white px-6 py-3.5 rounded-xl font-semibold transition"
                                >
                                    <span>My Album Submissions</span>
                                    <span>→</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default DistributorDashboardPage;