import { useMusicPlayer } from "../context/MusicPlayerContext";

interface MusicCardProps {
    songId: number;
    title: string;
    subtitle: string;
    image: string;
    onPlay: (songId: number) => void;
}

function MusicCard({
    songId,
    title,
    subtitle,
    image,
    onPlay,
}: MusicCardProps) {
    const { currentSong } = useMusicPlayer();
    const isPlaying = currentSong?.songId === songId;

    return (
        <div
            onClick={() => onPlay(songId)}
            className={`group relative flex flex-col bg-gray-900/80 hover:bg-gray-900 backdrop-blur-md border rounded-2xl p-4 transition-all duration-200 cursor-pointer shadow-xl shadow-black/20 hover:-translate-y-1 ${
                isPlaying
                    ? "border-green-400/50 bg-green-500/5"
                    : "border-gray-800/90 hover:border-green-400/40"
            }`}
        >
            {/* Artwork Container */}
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-gray-950 border border-white/5 shadow-md">
                <img
                    src={image}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Subtle Hover Gradient Vignette */}
                <div
                    className={`absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent transition-opacity duration-200 ${
                        isPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    }`}
                />

                {/* Now Playing Badge */}
                {isPlaying && (
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-950/85 backdrop-blur-md border border-green-400/40 text-green-400 text-[10px] font-bold uppercase tracking-wider shadow">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping" />
                        <span>Playing</span>
                    </span>
                )}

                {/* Floating Play Button */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onPlay(songId);
                    }}
                    aria-label={`Play ${title}`}
                    className={`absolute bottom-3 right-3 w-11 h-11 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 text-gray-950 flex items-center justify-center text-sm font-bold shadow-lg shadow-green-500/30 transition-all duration-200 hover:scale-110 ${
                        isPlaying
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0"
                    }`}
                >
                    ▶
                </button>
            </div>

            {/* Track Info */}
            <div className="mt-4 min-w-0 flex-1">
                <h3
                    className={`font-bold text-base truncate transition ${
                        isPlaying
                            ? "text-green-400"
                            : "text-white group-hover:text-green-400"
                    }`}
                >
                    {title}
                </h3>

                <p className="text-gray-400 text-xs sm:text-sm mt-1 truncate">
                    {subtitle}
                </p>
            </div>
        </div>
    );
}

export default MusicCard;