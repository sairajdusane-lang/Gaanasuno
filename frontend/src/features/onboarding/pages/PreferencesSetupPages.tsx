import { useState } from "react";
import { useNavigate } from "react-router-dom";

import type {
    MusicLanguage,
    MusicGenre,
} from "../types/preferences.types";

import { updateMyPreferences } from "../services/preferences.service";

const languages: { label: string; value: MusicLanguage }[] = [
    { label: "English", value: "ENGLISH" },
    { label: "Hindi", value: "HINDI" },
    { label: "Marathi", value: "MARATHI" },
    { label: "Punjabi", value: "PUNJABI" },
    { label: "Tamil", value: "TAMIL" },
    { label: "Telugu", value: "TELUGU" },
    { label: "Kannada", value: "KANNADA" },
    { label: "Malayalam", value: "MALAYALAM" },
    { label: "Bengali", value: "BENGALI" },
    { label: "Gujarati", value: "GUJARATI" },
    { label: "Urdu", value: "URDU" },
];

const genres: { label: string; value: MusicGenre; icon: string }[] = [
    { label: "Classical", value: "CLASSICAL", icon: "🎻" },
    { label: "Rock", value: "ROCK", icon: "🎸" },
    { label: "Pop", value: "POP", icon: "🎤" },
    { label: "Jazz", value: "JAZZ", icon: "🎷" },
    { label: "Indie", value: "INDIE", icon: "🎧" },
    { label: "Hip Hop", value: "HIP_HOP", icon: "🔥" },
    { label: "Bollywood", value: "BOLLYWOOD", icon: "🎬" },
    { label: "Electronic", value: "ELECTRONIC", icon: "⚡" },
    { label: "Devotional", value: "DEVOTIONAL", icon: "🪔" },
    { label: "Folk", value: "FOLK", icon: "🪕" },
];

function PreferencesSetupPage() {
    const navigate = useNavigate();

    const [selectedLanguages, setSelectedLanguages] =
        useState<MusicLanguage[]>([]);

    const [selectedGenres, setSelectedGenres] =
        useState<MusicGenre[]>([]);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const toggleLanguage = (language: MusicLanguage) => {
        setSelectedLanguages((previous) =>
            previous.includes(language)
                ? previous.filter((item) => item !== language)
                : previous.length < 10
                    ? [...previous, language]
                    : previous
        );
    };

    const toggleGenre = (genre: MusicGenre) => {
        setSelectedGenres((previous) =>
            previous.includes(genre)
                ? previous.filter((item) => item !== genre)
                : previous.length < 10
                    ? [...previous, genre]
                    : previous
        );
    };

    const handleSavePreferences = async () => {
        if (
            selectedLanguages.length === 0 ||
            selectedGenres.length === 0
        ) {
            setError("Please select at least one language and one genre.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            await updateMyPreferences({
                preferredLanguages: selectedLanguages,
                favouriteGenres: selectedGenres,
            });

            navigate("/home", { replace: true });

        } catch (error) {
            console.error("Failed to save preferences:", error);
            setError("Unable to save preferences. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const isReadyToSave =
        selectedLanguages.length > 0 && selectedGenres.length > 0;

    return (
        <div className="min-h-screen bg-gray-950 text-white px-4 sm:px-6 py-12 pb-28 relative overflow-x-hidden">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl" />
            </div>

            <div className="max-w-4xl mx-auto relative z-10">
                {/* Brand & Onboarding Header */}
                <div className="text-center mb-12">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-600 text-gray-950 flex items-center justify-center text-3xl mx-auto mb-5 shadow-lg shadow-green-500/20">
                        🎵
                    </div>

                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-widest mb-4">
                        <span>✨ Personalize Your Vibe</span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                        Welcome to GaanaSuno!
                    </h1>

                    <p className="text-gray-400 mt-3 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                        Tell us what you love listening to so we can tailor your home feed, trending mixes, and recommendations.
                    </p>
                </div>

                {/* Languages Section */}
                <section className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-3xl p-6 sm:p-8 mb-8 shadow-xl shadow-black/20">
                    <div className="flex flex-wrap justify-between items-center gap-3 pb-5 mb-6 border-b border-gray-800/80">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
                                <h2 className="text-xl sm:text-2xl font-bold text-white">
                                    Choose your languages
                                </h2>
                            </div>
                            <p className="text-xs sm:text-sm text-gray-400 mt-1">
                                Pick at least 1 language (up to 10)
                            </p>
                        </div>

                        <span
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border tabular-nums transition ${
                                selectedLanguages.length > 0
                                    ? "bg-green-500/10 text-green-400 border-green-500/30"
                                    : "bg-gray-950/80 text-gray-400 border-gray-800"
                            }`}
                        >
                            {selectedLanguages.length}/10 selected
                        </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                        {languages.map((language) => {
                            const isSelected = selectedLanguages.includes(
                                language.value
                            );

                            return (
                                <button
                                    key={language.value}
                                    type="button"
                                    onClick={() => toggleLanguage(language.value)}
                                    className={`relative rounded-2xl border px-4 py-4 font-semibold text-sm transition-all duration-200 flex items-center justify-between gap-2 group ${
                                        isSelected
                                            ? "bg-green-500/15 border-green-400 text-white shadow-lg shadow-green-500/10 scale-[1.02]"
                                            : "bg-gray-950/80 border-gray-800 text-gray-300 hover:border-green-500/40 hover:bg-gray-900 hover:text-white"
                                    }`}
                                >
                                    <span className="truncate">{language.label}</span>

                                    <span
                                        className={`w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 transition ${
                                            isSelected
                                                ? "bg-green-400 text-gray-950 font-bold"
                                                : "border border-gray-700 group-hover:border-gray-500"
                                        }`}
                                    >
                                        {isSelected ? "✓" : ""}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Genres Section */}
                <section className="bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-3xl p-6 sm:p-8 mb-10 shadow-xl shadow-black/20">
                    <div className="flex flex-wrap justify-between items-center gap-3 pb-5 mb-6 border-b border-gray-800/80">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                                <h2 className="text-xl sm:text-2xl font-bold text-white">
                                    Choose your favourite genres
                                </h2>
                            </div>
                            <p className="text-xs sm:text-sm text-gray-400 mt-1">
                                Pick at least 1 genre (up to 10)
                            </p>
                        </div>

                        <span
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border tabular-nums transition ${
                                selectedGenres.length > 0
                                    ? "bg-green-500/10 text-green-400 border-green-500/30"
                                    : "bg-gray-950/80 text-gray-400 border-gray-800"
                            }`}
                        >
                            {selectedGenres.length}/10 selected
                        </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                        {genres.map((genre) => {
                            const isSelected = selectedGenres.includes(
                                genre.value
                            );

                            return (
                                <button
                                    key={genre.value}
                                    type="button"
                                    onClick={() => toggleGenre(genre.value)}
                                    className={`relative rounded-2xl border px-4 py-4 font-semibold text-sm transition-all duration-200 flex items-center justify-between gap-2 group ${
                                        isSelected
                                            ? "bg-green-500/15 border-green-400 text-white shadow-lg shadow-green-500/10 scale-[1.02]"
                                            : "bg-gray-950/80 border-gray-800 text-gray-300 hover:border-green-500/40 hover:bg-gray-900 hover:text-white"
                                    }`}
                                >
                                    <span className="flex items-center gap-2.5 truncate">
                                        <span className="text-base shrink-0">
                                            {genre.icon}
                                        </span>
                                        <span className="truncate">{genre.label}</span>
                                    </span>

                                    <span
                                        className={`w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 transition ${
                                            isSelected
                                                ? "bg-green-400 text-gray-950 font-bold"
                                                : "border border-gray-700 group-hover:border-gray-500"
                                        }`}
                                    >
                                        {isSelected ? "✓" : ""}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Save Action Footer */}
                <div className="flex flex-col items-center">
                    {error && (
                        <div className="w-full max-w-md bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm mb-5 flex items-center gap-2.5">
                            <span>⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={handleSavePreferences}
                        disabled={saving || !isReadyToSave}
                        className="w-full sm:w-auto min-w-[260px] bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-gray-950 px-10 py-4 rounded-full font-bold text-base shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transition-all duration-200 flex items-center justify-center gap-2"
                    >
                        {saving ? (
                            <>
                                <span className="w-5 h-5 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                                <span>Saving Preferences...</span>
                            </>
                        ) : (
                            <>
                                <span>Save Preferences & Start Listening</span>
                                <span>→</span>
                            </>
                        )}
                    </button>

                    {!isReadyToSave && (
                        <p className="text-xs text-gray-500 mt-3">
                            Select at least 1 language and 1 genre to continue.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default PreferencesSetupPage;