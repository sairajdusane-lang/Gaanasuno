import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/auth.context";
import { searchMusic } from "../services/music-search.service";
import type { MusicSearchResults } from "../services/music-search.service";

interface TopNavbarProps {
    onPlaySong: (song: {
        songId: number;
        title: string;
        subtitle: string;
        image: string;
    }) => void;
}

function TopNavbar({ onPlaySong }: TopNavbarProps) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const searchContainerRef = useRef<HTMLDivElement>(null);

    const [query, setQuery] = useState("");
    const [results, setResults] = useState<MusicSearchResults>({
        songs: [],
        albums: [],
        artists: [],
    });
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                searchContainerRef.current &&
                !searchContainerRef.current.contains(event.target as Node)
            ) {
                setHasSearched(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleSearch = async () => {
        if (!query.trim()) {
            setResults({ songs: [], albums: [], artists: [] });
            setHasSearched(false);
            return;
        }

        try {
            setLoading(true);
            setHasSearched(true);

            const data = await searchMusic(query);
            setResults(data);
        } catch (error) {
            console.error("Music search failed:", error);
            setResults({ songs: [], albums: [], artists: [] });
        } finally {
            setLoading(false);
        }
    };

    const hasResults =
        results.songs.length > 0 ||
        results.albums.length > 0 ||
        results.artists.length > 0;

    return (
        <header className="sticky top-0 z-30 bg-gray-950/85 backdrop-blur-xl flex items-center justify-between gap-4 py-4 sm:py-5 border-b border-gray-800/80">
            {/* Search Bar & Results Popover */}
            <div ref={searchContainerRef} className="relative w-full max-w-xl">
                <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none">
                            🔍
                        </span>

                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onFocus={() => {
                                if (query.trim() && (hasResults || loading)) {
                                    setHasSearched(true);
                                }
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleSearch();
                                if (e.key === "Escape") setHasSearched(false);
                            }}
                            placeholder="Search songs, albums, artists..."
                            className="w-full bg-gray-900/90 border border-gray-800 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 rounded-full pl-11 pr-9 py-2.5 sm:py-3 text-sm text-white placeholder-gray-500 outline-none transition"
                        />

                        {query && (
                            <button
                                type="button"
                                onClick={() => {
                                    setQuery("");
                                    setResults({ songs: [], albums: [], artists: [] });
                                    setHasSearched(false);
                                }}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white text-xs p-1 transition"
                                title="Clear search"
                            >
                                ✕
                            </button>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleSearch}
                        disabled={loading}
                        className="bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 text-gray-950 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-sm font-bold shadow-lg shadow-green-500/15 transition shrink-0 flex items-center gap-2"
                    >
                        {loading ? (
                            <span className="w-4 h-4 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                        ) : (
                            <span>Search</span>
                        )}
                    </button>
                </div>

                {/* Dropdown Search Results */}
                {hasSearched && (
                    <div className="absolute top-full left-0 right-0 mt-3 bg-gray-900/95 backdrop-blur-2xl border border-gray-800 rounded-2xl shadow-2xl shadow-black/70 z-50 max-h-[70vh] overflow-y-auto p-4 sm:p-5">
                        {loading && (
                            <div className="py-6 flex items-center justify-center gap-3 text-gray-400 text-sm">
                                <span className="w-4 h-4 border-2 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                                <span>Searching catalog...</span>
                            </div>
                        )}

                        {!loading && !hasResults && (
                            <div className="py-8 text-center">
                                <p className="text-gray-300 font-semibold text-sm">
                                    No music found for "{query}"
                                </p>
                                <p className="text-gray-500 text-xs mt-1">
                                    Try searching by another song title, album, or artist name.
                                </p>
                            </div>
                        )}

                        {/* Songs Section */}
                        {!loading && results.songs.length > 0 && (
                            <section className="mb-5 last:mb-0">
                                <div className="flex items-center justify-between px-2 mb-2">
                                    <h3 className="text-green-400 text-[11px] font-bold uppercase tracking-widest">
                                        Songs
                                    </h3>
                                    <span className="text-[11px] text-gray-500 tabular-nums">
                                        {results.songs.length}
                                    </span>
                                </div>

                                <div className="space-y-1">
                                    {results.songs.map((song) => (
                                        <button
                                            key={song.id}
                                            type="button"
                                            onClick={() => {
                                                onPlaySong({
                                                    songId: song.id,
                                                    title: song.title,
                                                    subtitle: "GaanaSuno",
                                                    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400",
                                                });
                                                setHasSearched(false);
                                            }}
                                            className="w-full flex items-center gap-3.5 p-2.5 rounded-xl hover:bg-white/5 border border-transparent hover:border-gray-800 text-left transition group"
                                        >
                                            <div className="w-10 h-10 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 text-base shrink-0 group-hover:bg-green-400 group-hover:text-gray-950 transition">
                                                ♫
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="text-white text-sm font-semibold truncate group-hover:text-green-400 transition">
                                                    {song.title}
                                                </p>
                                                <p className="text-gray-500 text-xs mt-0.5">
                                                    Song • Click to play
                                                </p>
                                            </div>

                                            <span className="w-8 h-8 rounded-full bg-gray-800 group-hover:bg-green-400 text-green-400 group-hover:text-gray-950 flex items-center justify-center text-xs shrink-0 transition">
                                                ▶
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Albums Section */}
                        {!loading && results.albums.length > 0 && (
                            <section className="mb-5 last:mb-0 pt-4 first:pt-0 border-t first:border-t-0 border-gray-800/80">
                                <div className="flex items-center justify-between px-2 mb-2">
                                    <h3 className="text-green-400 text-[11px] font-bold uppercase tracking-widest">
                                        Albums
                                    </h3>
                                    <span className="text-[11px] text-gray-500 tabular-nums">
                                        {results.albums.length}
                                    </span>
                                </div>

                                <div className="space-y-1">
                                    {results.albums.map((album) => (
                                        <button
                                            key={album.id}
                                            type="button"
                                            onClick={() => {
                                                navigate(`/albums/${album.id}`);
                                                setHasSearched(false);
                                            }}
                                            className="w-full flex items-center gap-3.5 p-2.5 rounded-xl text-left hover:bg-white/5 border border-transparent hover:border-gray-800 transition group"
                                        >
                                            <img
                                                src={
                                                    album.coverImageUrl ||
                                                    "https://placehold.co/48x48?text=Album"
                                                }
                                                alt={album.title}
                                                className="w-11 h-11 rounded-lg object-cover shrink-0 border border-white/10"
                                            />

                                            <div className="min-w-0 flex-1">
                                                <p className="text-white text-sm font-semibold truncate group-hover:text-green-400 transition">
                                                    {album.title}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    Album
                                                </p>
                                            </div>

                                            <span className="text-gray-600 group-hover:text-green-400 text-sm transition">
                                                →
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Artists Section */}
                        {!loading && results.artists.length > 0 && (
                            <section className="pt-4 first:pt-0 border-t first:border-t-0 border-gray-800/80">
                                <div className="flex items-center justify-between px-2 mb-2">
                                    <h3 className="text-green-400 text-[11px] font-bold uppercase tracking-widest">
                                        Artists
                                    </h3>
                                    <span className="text-[11px] text-gray-500 tabular-nums">
                                        {results.artists.length}
                                    </span>
                                </div>

                                <div className="space-y-1">
                                    {results.artists.map((artist) => (
                                        <button
                                            key={artist.id}
                                            type="button"
                                            onClick={() => {
                                                navigate(`/artists/${artist.id}`);
                                                setHasSearched(false);
                                            }}
                                            className="w-full flex items-center gap-3.5 p-2.5 rounded-xl hover:bg-white/5 border border-transparent hover:border-gray-800 text-left transition group"
                                        >
                                            {artist.profileImageUrl ? (
                                                <img
                                                    src={artist.profileImageUrl}
                                                    alt={artist.name}
                                                    className="w-10 h-10 rounded-full object-cover shrink-0 border border-white/10"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-sm shrink-0">
                                                    🎤
                                                </div>
                                            )}

                                            <div className="min-w-0 flex-1">
                                                <p className="text-white text-sm font-semibold truncate group-hover:text-green-400 transition">
                                                    {artist.name}
                                                </p>
                                                <p className="text-gray-500 text-xs mt-0.5">
                                                    Verified Artist
                                                </p>
                                            </div>

                                            <span className="text-gray-600 group-hover:text-green-400 text-sm transition">
                                                →
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                )}
            </div>

            {/* User Profile Pill */}
            <button
                type="button"
                onClick={() => navigate("/profile")}
                className="flex items-center gap-3 bg-gray-900/90 hover:bg-gray-800 border border-gray-800 hover:border-green-400/40 pl-1.5 pr-1.5 sm:pr-4 py-1.5 rounded-full transition shrink-0 group shadow-lg shadow-black/20"
            >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-gray-950 font-extrabold text-sm shadow">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <span className="text-sm font-semibold text-gray-200 group-hover:text-green-400 hidden sm:block transition max-w-[140px] truncate">
                    {user?.name || "My Profile"}
                </span>
            </button>
        </header>
    );
}

export default TopNavbar;