import { useLocation } from "react-router-dom";
import MusicPlayer from "./MusicPlayer";
import { useMusicPlayer } from "../context/MusicPlayerContext";

function GlobalMusicPlayer() {
    const { pathname } = useLocation();
    const {
        currentSong,
        playbackUrl,
        isLoading,
        playNext,
        playPrevious,
        queue,
        currentIndex,
        playQueue,
    } = useMusicPlayer();

    // Hide player on authentication, onboarding, distributor studio, and admin routes
    const isHiddenRoute =
        pathname === "/" ||
        pathname.startsWith("/login") ||
        pathname.startsWith("/register") ||
        pathname.startsWith("/verify") ||
        pathname.startsWith("/onboarding") ||
        pathname.startsWith("/preferences") ||
        pathname.startsWith("/distributor") ||
        pathname.startsWith("/admin");

    if (isHiddenRoute) {
        return null;
    }

    return (
        <div className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none">
            <div className="pointer-events-auto shadow-[0_-12px_40px_rgba(0,0,0,0.65)]">
                <MusicPlayer
                    song={currentSong}
                    playbackUrl={playbackUrl}
                    isLoading={isLoading}
                    onNext={playNext}
                    onPrevious={playPrevious}
                    queue={queue}
                    currentIndex={currentIndex}
                    onPlayQueueSong={(index) => playQueue(queue, index)}
                />
            </div>
        </div>
    );
}

export default GlobalMusicPlayer;