import { useEffect, useRef, useState } from "react";
import { getSongDetails, type SongCredit } from "../services/album.service";

interface Song {
    songId: number;
    title: string;
    subtitle: string;
    image: string;
}

interface MusicPlayerProps {
    song: Song | null;
    playbackUrl: string | null;
    isLoading: boolean;
    onNext: () => void;
    onPrevious: () => void;
    queue: Song[];
    currentIndex: number;
    onPlayQueueSong: (index: number) => void;
}

function MusicPlayer({
    song,
    playbackUrl,
    isLoading,
    onNext,
    onPrevious,
    queue,
    currentIndex,
    onPlayQueueSong,
}: MusicPlayerProps) {
    const audioRef = useRef<HTMLAudioElement>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.7);
    const [previousVolume, setPreviousVolume] = useState(0.7);
    const [isExpanded, setIsExpanded] = useState(false);
    const [credits, setCredits] = useState<SongCredit[]>([]);
    const [isLoadingCredits, setIsLoadingCredits] = useState(false);

    useEffect(() => {
        const audio = audioRef.current;

        if (!audio || !playbackUrl) return;

        audio.src = playbackUrl;
        audio.load();

        setCurrentTime(0);
        setDuration(0);
        setIsPlaying(false);

        audio.play()
            .then(() => setIsPlaying(true))
            .catch((error) => {
                console.error("Audio playback failed:", error);
                setIsPlaying(false);
            });
    }, [playbackUrl]);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
        }
    }, [volume]);

    useEffect(() => {
        if (!song) {
            setCredits([]);
            return;
        }

        let isActive = true;

        const fetchCredits = async () => {
            try {
                setIsLoadingCredits(true);

                const details = await getSongDetails(song.songId);

                if (isActive) {
                    setCredits(details.credits || []);
                }
            } catch (error) {
                console.error("Failed to load song credits:", error);

                if (isActive) {
                    setCredits([]);
                }
            } finally {
                if (isActive) {
                    setIsLoadingCredits(false);
                }
            }
        };

        fetchCredits();

        return () => {
            isActive = false;
        };
    }, [song?.songId]);

    const togglePlay = async () => {
        const audio = audioRef.current;

        if (!audio || !playbackUrl) return;

        if (audio.paused) {
            try {
                await audio.play();
            } catch (error) {
                console.error("Unable to play audio:", error);
            }
        } else {
            audio.pause();
        }
    };

    const handleSeek = (value: number) => {
        const audio = audioRef.current;

        if (!audio) return;

        audio.currentTime = value;
        setCurrentTime(value);
    };

    const toggleMute = () => {
        if (volume > 0) {
            setPreviousVolume(volume);
            setVolume(0);
        } else {
            setVolume(previousVolume > 0 ? previousVolume : 0.7);
        }
    };

    const formatTime = (time: number) => {
        if (!Number.isFinite(time)) return "0:00";

        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);

        return `${minutes}:${seconds.toString().padStart(2, "0")}`;
    };

    const progressPercent =
        duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

    const upcomingSongs = queue.slice(currentIndex + 1, currentIndex + 11);

    return (
        <>
            <footer className="shrink-0 bg-gray-950/90 backdrop-blur-2xl border-t border-white/10 px-4 sm:px-6 py-3 relative">
                {/* Subtle Top Emerald Highlight Line */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-green-400/40 to-transparent" />

                <audio
                    ref={audioRef}
                    onTimeUpdate={(e) =>
                        setCurrentTime(e.currentTarget.currentTime)
                    }
                    onLoadedMetadata={(e) =>
                        setDuration(e.currentTarget.duration)
                    }
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={onNext}
                />

                <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-4">
                    {/* Left: Song Information */}
                    <div
                        onClick={() => song && setIsExpanded(true)}
                        className={`flex items-center gap-3.5 min-w-0 flex-1 ${
                            song ? "cursor-pointer group" : ""
                        }`}
                    >
                        {song ? (
                            <div className="relative w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-xl overflow-hidden border border-white/10 shadow-lg">
                                <img
                                    src={song.image}
                                    alt={song.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-bold">
                                    ↑
                                </div>
                            </div>
                        ) : (
                            <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 bg-gray-900 border border-gray-800 rounded-xl flex items-center justify-center text-lg">
                                🎵
                            </div>
                        )}

                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <p className="text-white text-sm font-bold truncate group-hover:text-green-400 transition">
                                    {song?.title || "No song playing"}
                                </p>
                                {isPlaying && (
                                    <span className="hidden md:inline-block w-2 h-2 rounded-full bg-green-400 animate-pulse shrink-0" />
                                )}
                            </div>

                            <p className="text-gray-400 text-xs truncate mt-0.5">
                                {isLoading
                                    ? "Loading audio stream..."
                                    : song?.subtitle || "Choose a song to start listening"}
                            </p>
                        </div>
                    </div>

                    {/* Center: Player Controls & Progress */}
                    <div className="flex flex-col items-center gap-1.5 flex-1 max-w-xl">
                        <div className="flex items-center gap-5 sm:gap-7">
                            <button
                                onClick={onPrevious}
                                disabled={isLoading || !song}
                                className="text-gray-400 hover:text-white disabled:opacity-30 transition text-base sm:text-lg"
                                title="Previous song"
                            >
                                ⏮
                            </button>

                            <button
                                onClick={togglePlay}
                                disabled={!playbackUrl || isLoading}
                                className="bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 text-gray-950 rounded-full w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center text-base sm:text-lg font-bold shadow-lg shadow-green-500/20 hover:scale-105 transition-all duration-150"
                                title={isPlaying ? "Pause" : "Play"}
                            >
                                {isLoading ? (
                                    <span className="w-4 h-4 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                                ) : isPlaying ? (
                                    "Ⅱ"
                                ) : (
                                    "▶"
                                )}
                            </button>

                            <button
                                onClick={onNext}
                                disabled={isLoading || !song}
                                className="text-gray-400 hover:text-white disabled:opacity-30 transition text-base sm:text-lg"
                                title="Next song"
                            >
                                ⏭
                            </button>
                        </div>

                        {/* Progress Bar */}
                        <div className="flex items-center gap-2.5 w-full">
                            <span className="text-gray-400 text-[11px] w-9 text-right tabular-nums">
                                {formatTime(currentTime)}
                            </span>

                            <div className="relative flex-1 flex items-center group">
                                <input
                                    type="range"
                                    min={0}
                                    max={duration || 0}
                                    step={0.1}
                                    value={currentTime}
                                    onChange={(e) =>
                                        handleSeek(Number(e.target.value))
                                    }
                                    disabled={!playbackUrl || !duration}
                                    style={{
                                        background: `linear-gradient(to right, #4ade80 ${progressPercent}%, #1f2937 ${progressPercent}%)`,
                                    }}
                                    className="w-full h-1.5 rounded-full appearance-none accent-green-400 cursor-pointer disabled:cursor-not-allowed"
                                />
                            </div>

                            <span className="text-gray-400 text-[11px] w-9 tabular-nums">
                                {formatTime(duration)}
                            </span>
                        </div>
                    </div>

                    {/* Right: Volume & Expand Controls */}
                    <div className="hidden sm:flex flex-1 justify-end items-center gap-3">
                        <button
                            type="button"
                            onClick={toggleMute}
                            className="text-gray-400 hover:text-white transition text-base"
                            title={volume === 0 ? "Unmute" : "Mute"}
                        >
                            {volume === 0 ? "🔇" : volume < 0.5 ? "🔉" : "🔊"}
                        </button>

                        <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.01}
                            value={volume}
                            onChange={(e) =>
                                setVolume(Number(e.target.value))
                            }
                            style={{
                                background: `linear-gradient(to right, #4ade80 ${volume * 100}%, #1f2937 ${volume * 100}%)`,
                            }}
                            className="w-24 h-1.5 rounded-full appearance-none accent-green-400 cursor-pointer"
                            title={`Volume: ${Math.round(volume * 100)}%`}
                        />

                        {song && (
                            <button
                                type="button"
                                onClick={() => setIsExpanded(true)}
                                className="ml-2 w-8 h-8 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-green-400/40 text-gray-400 hover:text-green-400 flex items-center justify-center text-xs transition"
                                title="Expand player & queue"
                            >
                                ⤢
                            </button>
                        )}
                    </div>
                </div>
            </footer>

            {/* Full-Screen Expanded Player Modal */}
            {isExpanded && song && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-950 text-white">
                    {/* Ambient Background Glow */}
                    <div className="pointer-events-none fixed inset-0 overflow-hidden">
                        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-emerald-600/20 rounded-full blur-3xl" />
                        <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl" />
                        <div className="absolute -bottom-40 left-1/3 w-[500px] h-[500px] bg-teal-600/15 rounded-full blur-3xl" />
                    </div>

                    <div className="min-h-full max-w-7xl mx-auto flex flex-col p-6 md:p-10 relative z-10">
                        {/* Top Bar */}
                        <div className="flex items-center justify-between pb-6 border-b border-white/10">
                            <div className="flex items-center gap-3 min-w-0">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/25 text-green-400 text-xs font-semibold uppercase tracking-widest shrink-0">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                    <span>Now Playing</span>
                                </span>
                                <h2 className="text-sm sm:text-base font-bold text-gray-200 truncate">
                                    {song.title}
                                </h2>
                            </div>

                            <button
                                onClick={() => setIsExpanded(false)}
                                className="w-10 h-10 rounded-full bg-gray-900/90 hover:bg-gray-800 border border-white/10 hover:border-green-400/40 text-gray-300 hover:text-green-400 backdrop-blur-md flex items-center justify-center text-lg transition shrink-0"
                                title="Minimize player"
                            >
                                ↓
                            </button>
                        </div>

                        {/* Main Split Layout */}
                        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start py-8">
                            {/* Left Column: Artwork & Controls */}
                            <div className="lg:col-span-6 flex flex-col items-center lg:sticky lg:top-8">
                                <div className="w-full max-w-md relative group">
                                    <div className="absolute -inset-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-3xl blur-2xl opacity-75 pointer-events-none" />
                                    <img
                                        src={song.image}
                                        alt={song.title}
                                        className="relative w-full aspect-square object-cover rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.75)] border border-white/15"
                                    />
                                </div>

                                <div className="w-full max-w-md mt-8 text-center lg:text-left">
                                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                                        {song.title}
                                    </h1>

                                    <p className="text-gray-400 mt-2 text-sm sm:text-base font-medium">
                                        {song.subtitle}
                                    </p>

                                    {/* Expanded Progress Bar */}
                                    <div className="mt-7">
                                        <input
                                            type="range"
                                            min={0}
                                            max={duration || 0}
                                            step={0.1}
                                            value={currentTime}
                                            onChange={(e) =>
                                                handleSeek(Number(e.target.value))
                                            }
                                            style={{
                                                background: `linear-gradient(to right, #4ade80 ${progressPercent}%, #1f2937 ${progressPercent}%)`,
                                            }}
                                            className="w-full h-1.5 rounded-full appearance-none accent-green-400 cursor-pointer"
                                        />

                                        <div className="flex justify-between text-xs text-gray-400 mt-2.5 tabular-nums font-medium">
                                            <span>{formatTime(currentTime)}</span>
                                            <span>{formatTime(duration)}</span>
                                        </div>
                                    </div>

                                    {/* Expanded Playback Controls */}
                                    <div className="flex items-center justify-center gap-10 mt-6">
                                        <button
                                            onClick={onPrevious}
                                            disabled={isLoading}
                                            className="text-3xl text-gray-300 hover:text-white hover:scale-110 transition disabled:opacity-40"
                                            title="Previous"
                                        >
                                            ⏮
                                        </button>

                                        <button
                                            onClick={togglePlay}
                                            disabled={!playbackUrl || isLoading}
                                            className="w-16 h-16 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 text-2xl font-bold flex items-center justify-center shadow-xl shadow-green-500/25 hover:scale-105 transition-all duration-150 disabled:opacity-40"
                                            title={isPlaying ? "Pause" : "Play"}
                                        >
                                            {isLoading ? (
                                                <span className="w-6 h-6 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                                            ) : isPlaying ? (
                                                "Ⅱ"
                                            ) : (
                                                "▶"
                                            )}
                                        </button>

                                        <button
                                            onClick={onNext}
                                            disabled={isLoading}
                                            className="text-3xl text-gray-300 hover:text-white hover:scale-110 transition disabled:opacity-40"
                                            title="Next"
                                        >
                                            ⏭
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Queue & Credits Cards */}
                            <div className="lg:col-span-6 space-y-6 w-full max-w-2xl mx-auto lg:max-w-none">
                                {/* Next in Queue */}
                                <div className="bg-gray-900/75 backdrop-blur-xl border border-gray-800/90 rounded-3xl p-6 shadow-xl shadow-black/30">
                                    <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-800/80">
                                        <div className="flex items-center gap-2.5">
                                            <span className="w-2 h-2 rounded-full bg-green-400" />
                                            <h3 className="text-lg font-bold text-white">
                                                Next in Queue
                                            </h3>
                                        </div>
                                        {upcomingSongs.length > 0 && (
                                            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 tabular-nums">
                                                {upcomingSongs.length} upcoming
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                                        {upcomingSongs.length > 0 ? (
                                            upcomingSongs.map((track, index) => {
                                                const actualIndex = currentIndex + 1 + index;

                                                return (
                                                    <button
                                                        key={`${track.songId}-${actualIndex}`}
                                                        onClick={() => onPlayQueueSong(actualIndex)}
                                                        className="w-full flex items-center gap-3.5 p-2.5 rounded-2xl hover:bg-white/5 border border-transparent hover:border-gray-800 transition text-left group"
                                                    >
                                                        <span className="text-xs text-gray-500 w-5 text-center font-semibold tabular-nums group-hover:hidden">
                                                            {index + 1}
                                                        </span>
                                                        <span className="text-xs text-green-400 w-5 text-center hidden group-hover:inline">
                                                            ▶
                                                        </span>

                                                        <img
                                                            src={track.image}
                                                            alt={track.title}
                                                            className="w-11 h-11 rounded-xl object-cover shrink-0 border border-white/10"
                                                        />

                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-sm font-semibold text-white truncate group-hover:text-green-400 transition">
                                                                {track.title}
                                                            </p>
                                                            <p className="text-xs text-gray-400 truncate mt-0.5">
                                                                {track.subtitle}
                                                            </p>
                                                        </div>
                                                    </button>
                                                );
                                            })
                                        ) : (
                                            <div className="py-8 text-center text-sm text-gray-500">
                                                No upcoming songs in queue
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Song Credits */}
                                <div className="bg-gray-900/75 backdrop-blur-xl border border-gray-800/90 rounded-3xl p-6 shadow-xl shadow-black/30">
                                    <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-gray-800/80">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                        <h3 className="text-lg font-bold text-white">
                                            Song Credits
                                        </h3>
                                    </div>

                                    {isLoadingCredits ? (
                                        <div className="py-4 flex items-center gap-3 text-sm text-gray-400">
                                            <span className="w-4 h-4 border-2 border-green-400/20 border-t-green-400 rounded-full animate-spin" />
                                            <span>Loading credits...</span>
                                        </div>
                                    ) : credits.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {credits.map((credit) => (
                                                <div
                                                    key={credit.id}
                                                    className="bg-gray-950/70 border border-gray-800/90 rounded-2xl p-3.5 flex flex-col justify-center"
                                                >
                                                    <p className="font-bold text-sm text-white truncate">
                                                        {credit.personName}
                                                    </p>
                                                    <p className="text-xs text-green-400/90 font-medium mt-1">
                                                        {credit.role
                                                            .replaceAll("_", " ")
                                                            .toLowerCase()
                                                            .replace(/\b\w/g, (char) => char.toUpperCase())}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500 py-2">
                                            No credits available for this song
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default MusicPlayer;