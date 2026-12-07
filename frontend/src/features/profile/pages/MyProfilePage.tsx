import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    getMyProfile,
    updateMyProfile,
    updateMyUsername,
} from "../services/profile.service";

import type { UserProfileResponse } from "../types/profile.types";
import axios from "axios";

function MyProfilePage() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState<UserProfileResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Edit profile states
    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState("");
    const [saving, setSaving] = useState(false);
    const [updateError, setUpdateError] = useState("");

    // Username editing states
    const [isEditingUsername, setIsEditingUsername] = useState(false);
    const [editedUsername, setEditedUsername] = useState("");
    const [savingUsername, setSavingUsername] = useState(false);
    const [usernameError, setUsernameError] = useState("");
    const [usernameSuccess, setUsernameSuccess] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await getMyProfile();
                setProfile(response);
                setEditedName(response.name || "");
            } catch {
                setError("Unable to load your profile.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleEdit = () => {
        setEditedName(profile?.name || "");
        setUpdateError("");
        setIsEditing(true);
    };

    const handleCancel = () => {
        setEditedName(profile?.name || "");
        setUpdateError("");
        setIsEditing(false);
    };

    const handleSave = async () => {
        const trimmedName = editedName.trim();

        if (!trimmedName) {
            setUpdateError("Name cannot be empty.");
            return;
        }

        if (trimmedName.length > 100) {
            setUpdateError("Name cannot exceed 100 characters.");
            return;
        }

        try {
            setSaving(true);
            setUpdateError("");

            const response = await updateMyProfile({
                name: trimmedName,
            });

            setProfile((previous) =>
                previous
                    ? { ...previous, name: response.name }
                    : previous
            );

            setEditedName(response.name);
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to update profile:", error);
            setUpdateError("Unable to update your name. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const handleEditUsername = () => {
        setEditedUsername(profile?.username || "");
        setUsernameError("");
        setUsernameSuccess("");
        setIsEditingUsername(true);
    };

    const handleCancelUsername = () => {
        setEditedUsername(profile?.username || "");
        setUsernameError("");
        setIsEditingUsername(false);
    };

    const handleSaveUsername = async () => {
        const trimmedUsername = editedUsername.trim();

        if (!/^[a-z0-9_]{3,30}$/.test(trimmedUsername)) {
            setUsernameError(
                "Username must be 3-30 characters and contain only lowercase letters, numbers and underscores."
            );
            return;
        }

        try {
            setSavingUsername(true);
            setUsernameError("");
            setUsernameSuccess("");

            const response = await updateMyUsername({
                username: trimmedUsername,
            });

            setProfile((previous) =>
                previous
                    ? { ...previous, username: response.username }
                    : previous
            );

            setEditedUsername(response.username);
            setIsEditingUsername(false);
            setUsernameSuccess("Username updated successfully!");
        } catch (error) {
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 409) {
                    setUsernameError("This username is already taken.");
                } else {
                    setUsernameError(
                        error.response?.data?.message ||
                        "Unable to update username. Please try again."
                    );
                }
            } else {
                setUsernameError("Something went wrong.");
            }
        } finally {
            setSavingUsername(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm tracking-wide">
                    Loading your profile...
                </p>
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-gray-900/80 backdrop-blur-xl border border-red-500/30 rounded-3xl p-8 text-center shadow-2xl">
                    <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-2xl mx-auto mb-4">
                        👤
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">
                        Profile Unavailable
                    </h2>
                    <p className="text-red-400 text-sm mb-6">
                        {error || "Profile not found."}
                    </p>
                    <button
                        onClick={() => navigate("/home")}
                        className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-green-400 font-semibold px-6 py-3 rounded-xl transition"
                    >
                        <span>← Back to Home</span>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen overflow-y-auto bg-gray-950 text-white p-6 md:p-10 !pb-48 relative overflow-x-hidden">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-4xl mx-auto relative z-10">
                {/* Back Navigation */}
                <button
                    onClick={() => navigate("/home")}
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-8 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">
                        ←
                    </span>
                    <span>Back to Home</span>
                </button>

                {/* Page Title */}
                <div className="mb-8">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-widest mb-3">
                        <span>👤 Account & Identity</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                        My Profile
                    </h1>
                </div>

                {/* Main Profile Card */}
                <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-800/90 rounded-3xl p-6 sm:p-8 md:p-10 shadow-2xl shadow-black/40 space-y-8">
                    {/* Profile Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-gray-800/80">
                        <div className="flex items-center gap-5">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-full bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 flex items-center justify-center text-3xl sm:text-4xl text-gray-950 font-extrabold shadow-lg shadow-green-500/20 border-2 border-white/15">
                                {profile.name?.charAt(0).toUpperCase() || "U"}
                            </div>

                            <div className="min-w-0">
                                <h2 className="text-2xl sm:text-3xl font-bold text-white truncate">
                                    {profile.name || "User"}
                                </h2>

                                <p className="text-green-400 font-medium text-sm sm:text-base mt-1 truncate">
                                    @{profile.username || "username_not_set"}
                                </p>

                                <p className="text-gray-400 text-xs sm:text-sm mt-1 tabular-nums">
                                    {profile.phoneNumber}
                                </p>
                            </div>
                        </div>

                        {!isEditing && (
                            <button
                                onClick={handleEdit}
                                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-green-500/15 transition self-start sm:self-auto shrink-0"
                            >
                                <span>✏️ Edit Profile</span>
                            </button>
                        )}
                    </div>

                    {/* Edit Name Section */}
                    {isEditing && (
                        <div className="bg-gray-950/90 border border-green-500/30 rounded-2xl p-6 shadow-inner">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-400" />
                                    <span>Edit Display Name</span>
                                </h3>
                                <span className="text-xs text-gray-500 tabular-nums">
                                    {editedName.length}/100
                                </span>
                            </div>

                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                Full Name
                            </label>

                            <input
                                type="text"
                                value={editedName}
                                onChange={(e) => setEditedName(e.target.value)}
                                maxLength={100}
                                placeholder="Enter your name"
                                className="w-full bg-gray-900 border border-gray-800 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition"
                            />

                            {updateError && (
                                <div className="mt-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-3.5 py-2.5 text-xs flex items-center gap-2">
                                    <span>⚠️</span>
                                    <span>{updateError}</span>
                                </div>
                            )}

                            <div className="flex flex-wrap gap-3 mt-5">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="bg-green-400 hover:bg-green-300 text-gray-950 px-6 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50 transition"
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>

                                <button
                                    onClick={handleCancel}
                                    disabled={saving}
                                    className="bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 px-6 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Social Connections Grid */}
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

                    {/* Account & Handle Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Username Card */}
                        <div className="bg-gray-950/70 border border-gray-800 rounded-2xl p-5">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Username Handle
                                </h3>

                                {!isEditingUsername && (
                                    <button
                                        onClick={handleEditUsername}
                                        className="text-green-400 hover:text-green-300 text-xs font-semibold transition"
                                    >
                                        ✏️ Edit
                                    </button>
                                )}
                            </div>

                            {!isEditingUsername ? (
                                <p className="text-white font-semibold text-base">
                                    @{profile.username || "Not set"}
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    <div className="relative">
                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-semibold">
                                            @
                                        </span>
                                        <input
                                            type="text"
                                            value={editedUsername}
                                            onChange={(e) =>
                                                setEditedUsername(e.target.value.toLowerCase())
                                            }
                                            maxLength={30}
                                            placeholder="username"
                                            className="w-full bg-gray-900 border border-gray-800 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 rounded-xl pl-8 pr-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition"
                                        />
                                    </div>

                                    <p className="text-gray-500 text-[11px] leading-relaxed">
                                        3–30 characters. Lowercase letters, numbers, and underscores only.
                                    </p>

                                    {usernameError && (
                                        <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg p-2.5">
                                            {usernameError}
                                        </p>
                                    )}

                                    <div className="flex gap-2.5 pt-1">
                                        <button
                                            onClick={handleSaveUsername}
                                            disabled={savingUsername}
                                            className="bg-green-400 hover:bg-green-300 text-gray-950 px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-50 transition"
                                        >
                                            {savingUsername ? "Saving..." : "Save"}
                                        </button>

                                        <button
                                            onClick={handleCancelUsername}
                                            disabled={savingUsername}
                                            className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-xl text-xs font-medium transition"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}

                            {usernameSuccess && (
                                <p className="text-green-400 text-xs mt-3 font-medium">
                                    ✓ {usernameSuccess}
                                </p>
                            )}
                        </div>

                        {/* Email Card */}
                        <div className="bg-gray-950/70 border border-gray-800 rounded-2xl p-5 flex flex-col justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
                                    Email Address
                                </p>
                                <p className="text-white font-semibold text-base truncate">
                                    {profile.email || "Not provided"}
                                </p>
                            </div>
                            <p className="text-xs text-gray-500 mt-3">
                                Registered phone: <span className="text-gray-400 tabular-nums">{profile.phoneNumber}</span>
                            </p>
                        </div>
                    </div>

                    {/* Music Preferences Section */}
                    <div className="pt-6 border-t border-gray-800/80 space-y-6">
                        {/* Preferred Languages */}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Preferred Languages
                                </p>
                                <span className="text-xs text-gray-500 tabular-nums">
                                    {profile.preferences.preferredLanguages.length} selected
                                </span>
                            </div>

                            {profile.preferences.preferredLanguages.length === 0 ? (
                                <p className="text-sm text-gray-500">No languages selected.</p>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {profile.preferences.preferredLanguages.map(
                                        (language) => (
                                            <span
                                                key={language}
                                                className="bg-green-500/10 border border-green-500/25 text-green-400 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide"
                                            >
                                                {language.replaceAll("_", " ")}
                                            </span>
                                        )
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Favourite Genres */}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Favourite Genres
                                </p>
                                <span className="text-xs text-gray-500 tabular-nums">
                                    {profile.preferences.favouriteGenres.length} selected
                                </span>
                            </div>

                            {profile.preferences.favouriteGenres.length === 0 ? (
                                <p className="text-sm text-gray-500">No genres selected.</p>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {profile.preferences.favouriteGenres.map(
                                        (genre) => (
                                            <span
                                                key={genre}
                                                className="bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide"
                                            >
                                                {genre.replaceAll("_", " ")}
                                            </span>
                                        )
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default MyProfilePage;