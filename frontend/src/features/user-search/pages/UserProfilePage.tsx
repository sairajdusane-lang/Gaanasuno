import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import type { UserProfileResponse } from "../types/user-profile.types";

import {
    getUserProfile,
    followUser,
    unfollowUser,
} from "../services/user-profile.service";

function UserProfilePage() {
    const { userId } = useParams();
    const navigate = useNavigate();

    const [profile, setProfile] = useState<UserProfileResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [followLoading, setFollowLoading] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            const id = Number(userId);

            if (!userId || !Number.isInteger(id) || id <= 0) {
                setError("Invalid user profile.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const response = await getUserProfile(id);
                setProfile(response);
            } catch {
                setError("Unable to load this profile.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [userId]);

    const handleFollowToggle = async () => {
        if (!profile || followLoading) return;

        try {
            setFollowLoading(true);

            if (profile.followedByMe) {
                await unfollowUser(profile.id);

                setProfile((previous) =>
                    previous
                        ? {
                              ...previous,
                              followedByMe: false,
                              followersCount: Math.max(
                                  0,
                                  previous.followersCount - 1
                              ),
                          }
                        : previous
                );
            } else {
                await followUser(profile.id);

                setProfile((previous) =>
                    previous
                        ? {
                              ...previous,
                              followedByMe: true,
                              followersCount: previous.followersCount + 1,
                          }
                        : previous
                );
            }
        } catch {
            setError("Unable to update follow status. Please try again.");
        } finally {
            setFollowLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm tracking-wide">
                    Loading profile...
                </p>
            </div>
        );
    }

    if (error && !profile) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-gray-900/80 backdrop-blur-xl border border-red-500/30 rounded-3xl p-8 text-center shadow-2xl">
                    <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-2xl mx-auto mb-4">
                        👤
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">
                        Profile Unavailable
                    </h2>
                    <p className="text-red-400 text-sm mb-6">{error}</p>
                    <button
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-green-400 font-semibold px-6 py-3 rounded-xl transition"
                    >
                        <span>← Go Back</span>
                    </button>
                </div>
            </div>
        );
    }

    if (!profile) return null;

    const displayName = profile.name || "Music Lover";
    const initial = displayName.charAt(0).toUpperCase();

    return (
        <div className="min-h-screen bg-gray-950 text-white px-5 py-8 md:px-10 pb-36 relative overflow-x-hidden">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-3xl mx-auto relative z-10">
                {/* Back Navigation */}
                <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-8 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">
                        ←
                    </span>
                    <span>Back</span>
                </button>

                {/* Main Profile Card */}
                <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-800/90 rounded-3xl p-6 sm:p-8 md:p-10 shadow-2xl shadow-black/40 space-y-8">
                    {/* Profile Header */}
                    <div className="flex flex-col sm:flex-row items-center sm:items-center justify-between gap-6 pb-8 border-b border-gray-800/80">
                        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
                            <div className="w-24 h-24 shrink-0 rounded-full bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 flex items-center justify-center text-4xl text-gray-950 font-extrabold shadow-lg shadow-green-500/20 border-2 border-white/15">
                                {initial}
                            </div>

                            <div className="min-w-0">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-[11px] font-semibold uppercase tracking-widest mb-2.5">
                                    <span>🎧 Listener Profile</span>
                                </div>

                                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                                    {displayName}
                                </h1>

                                {profile.username && (
                                    <p className="text-green-400 font-medium text-sm sm:text-base mt-1">
                                        @{profile.username}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Follow / Following Button */}
                        <button
                            onClick={handleFollowToggle}
                            disabled={followLoading}
                            className={`w-full sm:w-auto min-w-[160px] px-7 py-3.5 rounded-xl font-bold text-sm transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 shrink-0 ${
                                profile.followedByMe
                                    ? "bg-gray-800 hover:bg-red-500/10 text-white hover:text-red-400 border border-gray-700 hover:border-red-500/30"
                                    : "bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 shadow-lg shadow-green-500/20 hover:shadow-green-500/30"
                            }`}
                        >
                            {followLoading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                                    <span>Please wait...</span>
                                </>
                            ) : profile.followedByMe ? (
                                <>
                                    <span>✓ Following</span>
                                </>
                            ) : (
                                <>
                                    <span>+ Follow</span>
                                </>
                            )}
                        </button>
                    </div>

                    {/* Followers and Following */}
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
                            Community Connections
                        </p>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => navigate(`/users/${profile.id}/followers`)}
                                className="group bg-gray-950/70 hover:bg-gray-950 border border-gray-800 hover:border-green-400/40 rounded-2xl p-5 text-left transition-all duration-200 cursor-pointer flex items-center justify-between"
                            >
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 group-hover:text-green-400 transition">
                                        Followers
                                    </p>
                                    <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5 tabular-nums">
                                        {profile.followersCount}
                                    </p>
                                </div>
                                <span className="text-gray-600 group-hover:text-green-400 group-hover:translate-x-1 transition-all text-lg">
                                    →
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate(`/users/${profile.id}/following`)}
                                className="group bg-gray-950/70 hover:bg-gray-950 border border-gray-800 hover:border-green-400/40 rounded-2xl p-5 text-left transition-all duration-200 cursor-pointer flex items-center justify-between"
                            >
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 group-hover:text-green-400 transition">
                                        Following
                                    </p>
                                    <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5 tabular-nums">
                                        {profile.followingCount}
                                    </p>
                                </div>
                                <span className="text-gray-600 group-hover:text-green-400 group-hover:translate-x-1 transition-all text-lg">
                                    →
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Error Alert */}
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm flex items-center justify-center gap-2.5">
                            <span>⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default UserProfilePage;