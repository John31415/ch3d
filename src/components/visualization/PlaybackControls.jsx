
import {
    SkipBack,
    ChevronLeft,
    Play,
    Pause,
    ChevronRight,
    SkipForward,
} from 'lucide-react'

export default function PlaybackControls({ playback }) {
    const {
        currentIndex,
        totalSnapshots,
        progress,
        isPlaying,
        isFirst,
        isLast,
        first,
        previous,
        togglePlay,
        next,
        last,
        goTo,
    } = playback

    return (
        <section className="playback-controls">
            <div className="playback-header">
                <div>
                    <span className="section-eyebrow">EXECUTION</span>
                    <h2>Algorithm playback</h2>
                </div>

                <span className="step-counter">
                    {currentIndex + 1} / {totalSnapshots}
                </span>
            </div>

            <div className="playback-actions">
                <button
                    type="button"
                    className="playback-button"
                    onClick={first}
                    disabled={isFirst}
                    aria-label="First step"
                    title="First step"
                >
                    <SkipBack size={17} />
                </button>

                <button
                    type="button"
                    className="playback-button"
                    onClick={previous}
                    disabled={isFirst}
                    aria-label="Previous step"
                    title="Previous step"
                >
                    <ChevronLeft size={19} />
                </button>

                <button
                    type="button"
                    className="playback-button playback-primary"
                    onClick={togglePlay}
                    disabled={isLast && !isPlaying}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    title={isPlaying ? 'Pause' : 'Play'}
                >
                    {isPlaying ? (
                        <Pause size={18} />
                    ) : (
                        <Play size={18} />
                    )}
                </button>

                <button
                    type="button"
                    className="playback-button"
                    onClick={next}
                    disabled={isLast}
                    aria-label="Next step"
                    title="Next step"
                >
                    <ChevronRight size={19} />
                </button>

                <button
                    type="button"
                    className="playback-button"
                    onClick={last}
                    disabled={isLast}
                    aria-label="Last step"
                    title="Last step"
                >
                    <SkipForward size={17} />
                </button>
            </div>

            <div className="playback-progress">
                <input
                    type="range"
                    min="0"
                    max={totalSnapshots - 1}
                    value={currentIndex}
                    onChange={(event) => goTo(Number(event.target.value))}
                    aria-label="Execution progress"
                />

                <div className="progress-labels">
                    <span>Initial hull</span>
                    <span>{Math.round(progress * 100)}%</span>
                    <span>Final hull</span>
                </div>
            </div>
        </section>
    )
}
