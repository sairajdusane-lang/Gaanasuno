import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    getArtistMusic,
    getArtistAlbums,
    type ArtistMusic,
    type ArtistAlbum,
} from "../services/artist.service";
import { useMusicPlayer } from "../context/MusicPlayerContext";

function ArtistDetailsPage() {
    const { artistId } = useParams<{ artistId: string }>();
    const navigate = useNavigate();
    const { playSong, currentSong } = useMusicPlayer();

    const [artist, setArtist] = useState<ArtistMusic | null>(null);
    const [albums, setAlbums] = useState<ArtistAlbum[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadArtist = async () => {
            if (!artistId || !Number.isInteger(Number(artistId))) {
                setError("Invalid artist ID.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const id = Number(artistId);

                const artistData = await getArtistMusic(id);
                setArtist(artistData);

                try {
                    const albumData = await getArtistAlbums(id);
                    setAlbums(albumData);
                } catch (albumError) {
                    console.error("Failed to load artist albums:", albumError);
                    setAlbums([]);
                }
            } catch (err) {
                console.error("Failed to load artist:", err);
                setError("Unable to load artist details.");
            } finally {
                setLoading(false);
            }
        };

        loadArtist();
    }, [artistId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                <p className="text-gray-400 text-sm tracking-wide">
                    Loading artist profile...
                </p>
            </div>
        );
    }

    if (error || !artist) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-gray-900/80 backdrop-blur-xl border border-red-500/30 rounded-3xl p-8 text-center shadow-2xl">
                    <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-2xl mx-auto mb-4">
                        🎤
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">
                        Artist Unavailable
                    </h2>
                    <p className="text-red-400 text-sm mb-6">
                        {error || "Artist not found."}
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

    const formatRole = (role: string) =>
        role
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase());

    const firstCredit = artist.musicCredits[0];

    return (
        <div className="h-screen overflow-y-auto bg-gray-950 text-white pb-48 relative overflow-x-hidden">
            {/* Ambient Hero Glow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-gradient-to-b from-emerald-950/50 via-gray-950/85 to-gray-950" />
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-6xl mx-auto px-6 md:px-10 pt-6 md:pt-10 relative z-10">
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

                {/* Artist Hero Banner */}
                <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl shadow-black/40">
                    <div className="flex flex-col md:flex-row items-center md:items-end gap-8">
                        {/* Artist Avatar */}
                        <div className="relative shrink-0 group">
                            <img
                                src={
                                    artist.profileImageUrl ||
                                    "https://placehold.co/240x240?text=Artist"
                                }
                                alt={artist.name}
                                className="w-40 h-40 md:w-48 md:h-48 rounded-full object-cover shadow-[0_20px_50px_rgba(0,0,0,0.75)] border-2 border-white/15 group-hover:scale-[1.02] transition duration-300"
                            />
                            <span
                                className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-green-400 text-gray-950 flex items-center justify-center text-sm font-bold shadow-lg border-2 border-gray-950"
                                title="Verified Artist"
                            >
                                ✓
                            </span>
                        </div>

                        {/* Artist Details */}
                        <div className="flex-1 min-w-0 text-center md:text-left">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-widest mb-3">
                                <span>🎤 Verified Artist</span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                                {artist.name}
                            </h1>

                            {/* Role Badges */}
                            {artist.roles?.length > 0 && (
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-4">
                                    {artist.roles.map((role) => (
                                        <span
                                            key={role}
                                            className="px-3 py-1 rounded-full bg-gray-950/80 border border-gray-800 text-xs font-medium text-gray-300"
                                        >
                                            {formatRole(role)}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {artist.bio && (
                                <p className="text-gray-300/90 mt-4 max-w-2xl text-sm md:text-base leading-relaxed">
                                    {artist.bio}
                                </p>
                            )}

                            {/* Quick Stats & Play Top Song CTA */}
                            <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-4">
                                {firstCredit && (
                                    <button
                                        onClick={() =>
                                            playSong({
                                                songId: firstCredit.songId,
                                                title: firstCredit.songTitle,
                                                subtitle: artist.name,
                                                image:
                                                    artist.profileImageUrl ||
                                                    "https://placehold.co/240x240?text=Artist",
                                            })
                                        }
                                        className="inline-flex items-center gap-2.5 bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 font-bold px-7 py-3 rounded-full shadow-lg shadow-green-500/20 hover:shadow-green-500/30 hover:scale-105 transition-all duration-200 text-sm"
                                    >
                                        <span>▶</span>
                                        <span>Play Popular</span>
                                    </button>
                                )}

                                <div className="flex items-center gap-3 text-xs text-gray-400 bg-gray-950/70 border border-gray-800/80 px-4 py-2.5 rounded-full tabular-nums">
                                    <span>
                                        <strong className="text-white">
                                            {artist.musicCredits.length}
                                        </strong>{" "}
                                        {artist.musicCredits.length === 1
                                            ? "Song"
                                            : "Songs"}
                                    </span>
                                    <span className="text-gray-700">•</span>
                                    <span>
                                        <strong className="text-white">
                                            {albums.length}
                                        </strong>{" "}
                                        {albums.length === 1
                                            ? "Album"
                                            : "Albums"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Popular Songs Section */}
                <section className="mt-10 bg-gray-900/70 backdrop-blur-md border border-gray-800/90 rounded-3xl p-5 sm:p-7 shadow-xl shadow-black/20">
                    <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-800/80 px-2">
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl md:text-2xl font-bold text-white">
                                Popular Songs
                            </h2>
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-800 text-gray-400 tabular-nums">
                                {artist.musicCredits.length}
                            </span>
                        </div>
                        <span className="text-xs uppercase tracking-wider text-gray-500 font-semibold hidden sm:inline">
                            Credit Role
                        </span>
                    </div>

                    {artist.musicCredits.length === 0 ? (
                        <div className="py-10 text-center">
                            <p className="text-gray-400 text-sm">
                                No songs available for this artist yet.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-1.5">
                            {artist.musicCredits.map((credit, index) => {
                                const isCurrentTrack =
                                    currentSong?.songId === credit.songId;

                                return (
                                    <div
                                        key={`${credit.songId}-${credit.role}`}
                                        onClick={() =>
                                            playSong({
                                                songId: credit.songId,
                                                title: credit.songTitle,
                                                subtitle: artist.name,
                                                image:
                                                    artist.profileImageUrl ||
                                                    "https://placehold.co/240x240?text=Artist",
                                            })
                                        }
                                        className={`flex items-center justify-between gap-4 px-4 py-3.5 rounded-2xl cursor-pointer transition-all duration-150 group ${
                                            isCurrentTrack
                                                ? "bg-green-500/10 border border-green-500/30"
                                                : "hover:bg-white/5 border border-transparent"
                                        }`}
                                    >
                                        <div className="flex items-center gap-4 min-w-0 flex-1">
                                            <span
                                                className={`w-6 text-center text-sm font-semibold tabular-nums shrink-0 ${
                                                    isCurrentTrack
                                                        ? "text-green-400"
                                                        : "text-gray-500 group-hover:text-gray-300"
                                                }`}
                                            >
                                                {index + 1}
                                            </span>

                                            <div className="min-w-0 flex-1">
                                                <p
                                                    className={`font-semibold text-sm sm:text-base truncate transition ${
                                                        isCurrentTrack
                                                            ? "text-green-400"
                                                            : "text-white group-hover:text-green-400"
                                                    }`}
                                                >
                                                    {credit.songTitle}
                                                </p>
                                                <p className="text-xs text-gray-500 sm:hidden mt-0.5">
                                                    {formatRole(credit.role)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 shrink-0">
                                            <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-gray-950/80 border border-gray-800 text-xs font-medium text-gray-400">
                                                {formatRole(credit.role)}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    playSong({
                                                        songId: credit.songId,
                                                        title: credit.songTitle,
                                                        subtitle: artist.name,
                                                        image:
                                                            artist.profileImageUrl ||
                                                            "https://placehold.co/240x240?text=Artist",
                                                    });
                                                }}
                                                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-200 ${
                                                    isCurrentTrack
                                                        ? "bg-green-400 text-gray-950 shadow-lg shadow-green-500/20"
                                                        : "bg-gray-800 group-hover:bg-green-400 text-green-400 group-hover:text-gray-950 group-hover:scale-105"
                                                }`}
                                                title="Play song"
                                            >
                                                ▶
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Discography / Albums Section */}
                <section className="mt-10">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-bold text-white">
                                Albums
                            </h2>
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-900 border border-gray-800 text-gray-400 tabular-nums">
                                {albums.length}
                            </span>
                        </div>
                    </div>

                    {albums.length === 0 ? (
                        <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-10 text-center">
                            <p className="text-gray-400 text-sm">
                                No albums available for this artist yet.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                            {albums.map((album) => (
                                <button
                                    key={album.albumId}
                                    onClick={() =>
                                        navigate(`/albums/${album.albumId}`)
                                    }
                                    className="bg-gray-900/70 hover:bg-gray-900 border border-gray-800/90 hover:border-green-500/40 rounded-2xl p-3.5 text-left group transition-all duration-200 shadow-lg shadow-black/20 hover:-translate-y-1 flex flex-col"
                                >
                                    <div className="relative aspect-square w-full overflow-hidden rounded-xl mb-3.5 bg-gray-950">
                                        <img
                                            src={
                                                album.coverImageUrl ||
                                                "https://placehold.co/300x300?text=Album"
                                            }
                                            alt={album.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-end justify-end p-3">
                                            <span className="w-10 h-10 rounded-full bg-green-400 text-gray-950 flex items-center justify-center text-sm font-bold shadow-lg translate-y-2 group-hover:translate-y-0 transition">
                                                ▶
                                            </span>
                                        </div>
                                    </div>

                                    <h3 className="font-bold text-sm sm:text-base text-white truncate group-hover:text-green-400 transition">
                                        {album.title}
                                    </h3>

                                    <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-400">
                                        {album.releaseDate && (
                                            <span className="tabular-nums">
                                                {album.releaseDate.substring(0, 4)}
                                            </span>
                                        )}
                                        {album.releaseDate && album.language && (
                                            <span>•</span>
                                        )}
                                        {album.language && (
                                            <span className="truncate">
                                                {album.language.replaceAll("_", " ")}
                                            </span>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default ArtistDetailsPage;