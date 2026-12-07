import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../auth/context/auth.context";
import { getMyDistributorProfile } from "../../distributor/services/dsitributor.service";
import { getMyPlaylists } from "../services/playlist.service";
import type { PlaylistResponse } from "../types/playlist.types";

interface SidebarProps {
    onSearchClick: () => void;
}

function Sidebar({ onSearchClick }: SidebarProps) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const [checkingDistributor, setCheckingDistributor] = useState(false);
    const [portalError, setPortalError] = useState("");

    const [playlists, setPlaylists] = useState<PlaylistResponse[]>([]);
    const [loadingPlaylists, setLoadingPlaylists] = useState(true);

    useEffect(() => {
        const loadPlaylists = async () => {
            try {
                const data = await getMyPlaylists();
                setPlaylists(data);
            } catch (error) {
                console.error("Failed to load playlists:", error);
            } finally {
                setLoadingPlaylists(false);
            }
        };

        void loadPlaylists();
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const handleDistributorPortal = async () => {
        if (checkingDistributor) return;

        setPortalError("");
        setCheckingDistributor(true);

        try {
            await getMyDistributorProfile();
            navigate("/distributor/dashboard");
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                navigate("/distributor/register");
            } else {
                setPortalError(
                    "Unable to check your distributor profile. Please try again."
                );
            }
        } finally {
            setCheckingDistributor(false);
        }
    };

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
            isActive
                ? "bg-green-500/15 text-green-400 border border-green-500/25 shadow-sm shadow-green-500/5 font-semibold"
                : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
        }`;

    return (
        <aside className="w-68 h-full min-h-0 bg-gray-950/95 backdrop-blur-xl border-r border-gray-800/90 p-6 pb-36 hidden md:flex flex-col overflow-y-auto shrink-0 relative">
            {/* Subtle Ambient Top Glow */}
            <div className="pointer-events-none absolute -top-24 -left-24 w-56 h-56 bg-green-500/10 rounded-full blur-3xl" />

            {/* Brand Logo */}
            <div
                onClick={() => navigate("/home")}
                className="relative z-10 flex items-center gap-3 mb-10 cursor-pointer group"
            >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-emerald-600 text-gray-950 flex items-center justify-center text-xl shadow-lg shadow-green-500/20 group-hover:scale-105 transition">
                    🎵
                </div>
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-green-400 via-emerald-300 to-white bg-clip-text text-transparent">
                        GaanaSuno
                    </h1>
                    <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">
                        Music Studio
                    </p>
                </div>
            </div>

            {/* Primary Navigation */}
            <div className="relative z-10">
                <p className="text-gray-500 text-[11px] font-semibold uppercase tracking-widest mb-3 px-2">
                    Menu
                </p>

                <nav className="space-y-1.5">
                    <NavLink to="/home" className={linkClass}>
                        <span>🏠</span>
                        <span>Home</span>
                    </NavLink>

                    <button
                        type="button"
                        onClick={onSearchClick}
                        className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 border border-transparent transition-all duration-150"
                    >
                        <span>🔎</span>
                        <span>Search People</span>
                    </button>

                    <NavLink to="/explore" className={linkClass}>
                        <span>🔍</span>
                        <span>Explore</span>
                    </NavLink>

                    <NavLink to="/library" className={linkClass}>
                        <span>📚</span>
                        <span>My Library</span>
                    </NavLink>

                    <NavLink to="/liked-songs" className={linkClass}>
                        <span>❤️</span>
                        <span>Liked Songs</span>
                    </NavLink>
                </nav>
            </div>

            {/* Your Playlists */}
            <div className="relative z-10 mt-8 pt-6 border-t border-gray-800/80">
                <div className="flex items-center justify-between mb-3 px-2">
                    <p className="text-gray-500 text-[11px] font-semibold uppercase tracking-widest">
                        Your Playlists
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate("/library")}
                        title="View all playlists"
                        className="w-6 h-6 rounded-lg bg-gray-900 hover:bg-green-400/15 border border-gray-800 hover:border-green-500/30 text-gray-400 hover:text-green-400 flex items-center justify-center text-sm font-bold transition"
                    >
                        +
                    </button>
                </div>

                {loadingPlaylists ? (
                    <div className="space-y-2 px-2">
                        {[1, 2, 3].map((skeleton) => (
                            <div
                                key={skeleton}
                                className="h-8 rounded-lg bg-gray-900/80 animate-pulse"
                            />
                        ))}
                    </div>
                ) : playlists.length === 0 ? (
                    <div className="bg-gray-900/50 border border-dashed border-gray-800 rounded-xl p-3.5 mx-1 text-center">
                        <p className="text-gray-400 text-xs">
                            No playlists yet.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
                        {playlists.map((playlist) => (
                            <button
                                key={playlist.playlistId}
                                type="button"
                                onClick={() =>
                                    navigate(`/playlists/${playlist.playlistId}`)
                                }
                                className="w-full flex items-center gap-2.5 text-left px-3.5 py-2.5 rounded-xl text-gray-400 hover:text-green-400 hover:bg-white/5 transition text-sm group"
                                title={playlist.name}
                            >
                                <span className="text-xs opacity-75 group-hover:opacity-100 shrink-0">
                                    🎶
                                </span>
                                <span className="truncate font-medium">
                                    {playlist.name}
                                </span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Account & Creator Portal */}
            <div className="relative z-10 mt-8 pt-6 border-t border-gray-800/80">
                <p className="text-gray-500 text-[11px] font-semibold uppercase tracking-widest mb-3 px-2">
                    Account
                </p>

                <div className="space-y-1.5">
                    <NavLink to="/profile" className={linkClass}>
                        <span>👤</span>
                        <span>My Profile</span>
                    </NavLink>

                    <button
                        type="button"
                        onClick={handleDistributorPortal}
                        disabled={checkingDistributor}
                        className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-green-400 hover:bg-green-500/10 border border-transparent hover:border-green-500/20 transition-all duration-150 disabled:opacity-50"
                    >
                        <span>{checkingDistributor ? "⏳" : "🎤"}</span>
                        <span className="truncate">
                            {checkingDistributor
                                ? "Checking..."
                                : "For Artists & Labels"}
                        </span>
                    </button>
                </div>

                {portalError && (
                    <div className="mt-2.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-3 py-2 text-xs">
                        {portalError}
                    </div>
                )}
            </div>

            {/* Logout Footer */}
            <div className="relative z-10 mt-auto pt-6 shrink-0">
                <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 text-left px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/25 transition"
                >
                    <span>↪</span>
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;