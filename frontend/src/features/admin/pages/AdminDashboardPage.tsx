import { Link } from "react-router-dom";
import { useAuth } from "../../auth/context/auth.context";

function AdminDashboardPage() {
    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen bg-gray-950 text-white p-6 md:p-10 relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl" />
                <div className="absolute bottom-0 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-6xl mx-auto relative z-10">
                {/* Top Header Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 mb-10 border-b border-gray-800/80">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                            <span>Control Center</span>
                        </div>

                        <h1 className="text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                            GaanaSuno Admin 🎵
                        </h1>

                        <p className="text-gray-400 mt-2 text-sm md:text-base">
                            Welcome back,{" "}
                            <span className="text-white font-medium">
                                {user?.name || "Administrator"}
                            </span>
                        </p>
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-auto">
                        <div className="hidden md:flex items-center gap-3 bg-gray-900/80 border border-gray-800 rounded-xl px-4 py-2.5">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-400 to-emerald-600 text-gray-950 font-bold flex items-center justify-center text-sm">
                                {(user?.name?.[0] || "A").toUpperCase()}
                            </div>
                            <div className="text-left">
                                <p className="text-xs font-semibold text-white leading-none">
                                    {user?.name || "Administrator"}
                                </p>
                                <p className="text-[11px] text-green-400 mt-1 leading-none">
                                    Admin Access
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={logout}
                            className="inline-flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 text-red-400 font-medium px-5 py-2.5 rounded-xl transition-all duration-200"
                        >
                            <span>Logout</span>
                            <span>→</span>
                        </button>
                    </div>
                </div>

                {/* Section Heading */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl md:text-2xl font-bold text-white">
                            Administration
                        </h2>
                        <p className="text-sm text-gray-400 mt-1">
                            Manage platform onboarding, catalog approvals, and content moderation.
                        </p>
                    </div>
                </div>

                {/* Action Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Distributor Applications Card */}
                    <Link
                        to="/admin/distributors"
                        className="group relative overflow-hidden bg-gray-900/80 hover:bg-gray-900 backdrop-blur-md border border-gray-800 hover:border-green-400/50 rounded-2xl p-8 transition-all duration-300 shadow-xl shadow-black/20 hover:-translate-y-1 flex flex-col justify-between"
                    >
                        <div className="absolute -right-12 -top-12 w-40 h-40 bg-green-500/5 group-hover:bg-green-500/10 rounded-full blur-2xl transition-all duration-300" />

                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500/20 via-emerald-500/10 to-gray-800 border border-green-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
                                    🎤
                                </div>

                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-800/80 border border-gray-700 text-xs font-medium text-gray-300 group-hover:border-green-500/30 group-hover:text-green-400 transition">
                                    Onboarding
                                </span>
                            </div>

                            <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-green-400 transition">
                                Distributor Applications
                            </h3>

                            <p className="text-gray-400 mt-3 text-sm md:text-base leading-relaxed">
                                View, approve, and reject distributor registrations from artists and record labels.
                            </p>
                        </div>

                        <div className="mt-8 pt-4 border-t border-gray-800/80 flex items-center justify-between text-sm font-semibold text-green-400">
                            <span>Manage Applications</span>
                            <span className="group-hover:translate-x-1.5 transition-transform duration-200">
                                →
                            </span>
                        </div>
                    </Link>

                    {/* Album Submissions Card */}
                    <Link
                        to="/admin/album-submissions"
                        className="group relative overflow-hidden bg-gray-900/80 hover:bg-gray-900 backdrop-blur-md border border-gray-800 hover:border-green-400/50 rounded-2xl p-8 transition-all duration-300 shadow-xl shadow-black/20 hover:-translate-y-1 flex flex-col justify-between"
                    >
                        <div className="absolute -right-12 -top-12 w-40 h-40 bg-emerald-500/5 group-hover:bg-emerald-500/10 rounded-full blur-2xl transition-all duration-300" />

                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-green-500/10 to-gray-800 border border-emerald-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
                                    💿
                                </div>

                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-800/80 border border-gray-700 text-xs font-medium text-gray-300 group-hover:border-green-500/30 group-hover:text-green-400 transition">
                                    Catalog Review
                                </span>
                            </div>

                            <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-green-400 transition">
                                Album Submissions
                            </h3>

                            <p className="text-gray-400 mt-3 text-sm md:text-base leading-relaxed">
                                Review submitted albums, verify audio tracks, resolve artist credits, and publish releases.
                            </p>
                        </div>

                        <div className="mt-8 pt-4 border-t border-gray-800/80 flex items-center justify-between text-sm font-semibold text-green-400">
                            <span>Review Submissions</span>
                            <span className="group-hover:translate-x-1.5 transition-transform duration-200">
                                →
                            </span>
                        </div>
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default AdminDashboardPage;