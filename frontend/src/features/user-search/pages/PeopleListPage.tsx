import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    getFollowers,
    getFollowing
} from "../services/people-list.service";

import type { UserListResponse } from "../types/people-list.types";

function PeopleListPage() {
    const { userId, listType } = useParams();
    const navigate = useNavigate();

    const [data, setData] = useState<UserListResponse | null>(null);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const isFollowers = listType === "followers";
    const isFollowing = listType === "following";

    useEffect(() => {
        setPage(0);
        setSearchQuery("");
    }, [userId, listType]);

    useEffect(() => {
        const fetchPeople = async () => {
            if (!userId || (!isFollowers && !isFollowing)) {
                setError("Invalid people list.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const id = Number(userId);

                if (!Number.isInteger(id) || id <= 0) {
                    throw new Error("Invalid user ID");
                }

                const response = isFollowers
                    ? await getFollowers(id, page, 20)
                    : await getFollowing(id, page, 20);

                setData(response);
            } catch {
                setError("Unable to load people. Please try again.");
                setData(null);
            } finally {
                setLoading(false);
            }
        };

        fetchPeople();
    }, [userId, listType, page, isFollowers, isFollowing]);

    const filteredUsers =
        data?.users.filter((user) =>
            (user.name || "Unknown User")
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
        ) ?? [];

    return (
        <div className="min-h-screen bg-gray-950 text-white p-6 md:p-10 pb-36 relative overflow-x-hidden">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-3xl mx-auto relative z-10">
                {/* Back Navigation */}
                <button
                    type="button"
                    onClick={() => navigate("/home")}
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-8 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">
                        ←
                    </span>
                    <span>Go back to home page</span>
                </button>

                {/* Page Header & Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 mb-8 border-b border-gray-800/80">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-widest mb-3">
                            <span>👥 Community Network</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                            {isFollowers ? "Followers" : "Following"}
                        </h1>

                        <p className="text-gray-400 text-sm mt-2">
                            {isFollowers
                                ? "Listeners and creators following this profile."
                                : "People and artists this profile is connected with."}
                        </p>
                    </div>

                    {/* Quick Tab Switcher between Followers & Following */}
                    {userId && (isFollowers || isFollowing) && (
                        <div className="inline-flex items-center bg-gray-900/90 border border-gray-800 rounded-2xl p-1 self-start sm:self-auto">
                            <button
                                type="button"
                                onClick={() => navigate(`/users/${userId}/followers`)}
                                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                                    isFollowers
                                        ? "bg-green-400 text-gray-950 shadow-md shadow-green-500/10"
                                        : "text-gray-400 hover:text-white"
                                }`}
                            >
                                Followers
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate(`/users/${userId}/following`)}
                                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                                    isFollowing
                                        ? "bg-green-400 text-gray-950 shadow-md shadow-green-500/10"
                                        : "text-gray-400 hover:text-white"
                                }`}
                            >
                                Following
                            </button>
                        </div>
                    )}
                </div>

                {/* Loading Skeletons */}
                {loading && (
                    <div className="space-y-3">
                        {[1, 2, 3, 4, 5].map((skeleton) => (
                            <div
                                key={skeleton}
                                className="bg-gray-900/70 border border-gray-800/80 rounded-2xl p-4 flex items-center justify-between animate-pulse"
                            >
                                <div className="flex items-center gap-3.5">
                                    <div className="w-11 h-11 rounded-full bg-gray-800" />
                                    <div className="space-y-2">
                                        <div className="h-4 w-36 bg-gray-800 rounded" />
                                        <div className="h-3 w-20 bg-gray-800/70 rounded" />
                                    </div>
                                </div>
                                <div className="h-4 w-24 bg-gray-800/70 rounded" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Error Alert */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-2xl p-5 flex items-center gap-3">
                        <span className="text-lg leading-none">⚠️</span>
                        <p className="text-sm font-medium">{error}</p>
                    </div>
                )}

                {/* People List & Pagination */}
                {!loading && !error && data && (
                    <>
                        {data.users.length > 0 && (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 tabular-nums">
                                    Showing {filteredUsers.length} of {data.users.length} on this page
                                </p>

                                <div className="relative w-full sm:w-64">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none">
                                        🔍
                                    </span>
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Filter by name..."
                                        className="w-full bg-gray-900/90 border border-gray-800 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 outline-none transition"
                                    />
                                </div>
                            </div>
                        )}

                        {data.users.length === 0 ? (
                            <div className="bg-gray-900/60 backdrop-blur-md border border-gray-800 rounded-3xl p-12 text-center shadow-xl shadow-black/20">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500/20 to-gray-800 border border-white/10 flex items-center justify-center text-3xl mx-auto mb-4">
                                    👥
                                </div>
                                <h2 className="text-lg font-bold text-white">
                                    {isFollowers
                                        ? "No followers yet"
                                        : "Not following anyone yet"}
                                </h2>
                                <p className="text-gray-400 text-sm mt-1">
                                    {isFollowers
                                        ? "When people follow this profile, they will appear here."
                                        : "Profiles followed by this user will show up right here."}
                                </p>
                            </div>
                        ) : filteredUsers.length === 0 ? (
                            <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-8 text-center">
                                <p className="text-gray-300 text-sm font-medium">
                                    No users match "{searchQuery}"
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {filteredUsers.map((user) => {
                                    const displayName = user.name || "Unknown User";
                                    const initial = displayName.charAt(0).toUpperCase();

                                    return (
                                        <button
                                            key={user.id}
                                            type="button"
                                            onClick={() => navigate(`/users/${user.id}`)}
                                            className="w-full flex items-center justify-between gap-4 bg-gray-900/80 hover:bg-gray-900 backdrop-blur-md border border-gray-800/90 hover:border-green-400/40 rounded-2xl p-4 sm:p-5 text-left transition-all duration-200 group shadow-lg shadow-black/20 hover:-translate-y-0.5"
                                        >
                                            <div className="flex items-center gap-4 min-w-0">
                                                <div className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-green-400/20 via-emerald-500/15 to-gray-800 border border-green-500/25 text-green-400 font-bold text-lg flex items-center justify-center group-hover:scale-105 transition">
                                                    {initial}
                                                </div>

                                                <div className="min-w-0">
                                                    <h3 className="font-bold text-base text-white truncate group-hover:text-green-400 transition">
                                                        {displayName}
                                                    </h3>
                                                    <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                                                        Member #{user.id}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-950/80 group-hover:bg-green-400/10 border border-gray-800 group-hover:border-green-500/30 text-green-400 text-xs sm:text-sm font-semibold shrink-0 transition">
                                                <span>View Profile</span>
                                                <span className="group-hover:translate-x-1 transition-transform">
                                                    →
                                                </span>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Pagination Bar */}
                        <div className="flex items-center justify-between gap-4 mt-8 pt-6 border-t border-gray-800/80">
                            <button
                                onClick={() => setPage((prev) => prev - 1)}
                                disabled={page === 0}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 text-sm font-semibold text-white disabled:opacity-40 disabled:pointer-events-none transition"
                            >
                                <span>←</span>
                                <span>Previous</span>
                            </button>

                            <span className="px-4 py-1.5 rounded-full bg-gray-900/80 border border-gray-800 text-gray-400 text-xs sm:text-sm font-medium tabular-nums">
                                Page <strong className="text-white">{data.page + 1}</strong> of{" "}
                                <strong className="text-white">{Math.max(data.totalPages, 1)}</strong>
                            </span>

                            <button
                                onClick={() => setPage((prev) => prev + 1)}
                                disabled={!data.hasNext}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 text-sm font-semibold text-white disabled:opacity-40 disabled:pointer-events-none transition"
                            >
                                <span>Next</span>
                                <span>→</span>
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default PeopleListPage;