import {
    SkipBack,
    ChevronLeft,
    Play,
    Pause,
    ChevronRight,
    SkipForward,
} from 'lucide-react'

export default function PlaybackControls({ playback, headingLevel = 2 }) {
    const Heading = `h${headingLevel}`
    const {
        currentIndex,
        totalSnapshots,
        progress,
        isPlaying,
        isFirst,
        isLast,
        currentPhase,
        phaseIndex,
        totalPhases,
        phaseProgress,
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
                    <Heading>Algorithm playback</Heading>
                </div>

                <span className="step-counter">
                    {currentIndex + 1} / {totalSnapshots}
                </span>
            </div>

            <div className="playback-phase">
                <div className="playback-phase-header">
                    <span className="section-eyebrow">
                        {currentPhase ? 'CURRENT OPERATION' : 'ALGORITHM STATE'}
                    </span>

                    {currentPhase && (
                        <span className="playback-phase-counter">
                            Phase {phaseIndex + 1} / {totalPhases}
                        </span>
                    )}
                </div>

                <h3 className="playback-phase-title">
                    {currentPhase?.label ?? 'Initial state'}
                </h3>

                <p className="playback-phase-description">
                    {currentPhase?.description ??
                        'All input points are available. The algorithm will select four points to construct the initial tetrahedron.'}
                </p>

                {currentPhase && (
                    <div
                        className="playback-phase-progress"
                        role="progressbar"
                        aria-label="Phase progress"
                        aria-valuenow={Math.round(phaseProgress * 100)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <div
                            className="playback-phase-progress-fill"
                            style={{
                                width: `${phaseProgress * 100}%`,
                            }}
                        />
                    </div>
                )}
            </div>

            <div className="playback-actions">
                <button
                    type="button"
                    className="playback-button"
                    onClick={first}
                    disabled={isFirst}
                    aria-label="Initial state"
                    title="Initial state"
                >
                    <SkipBack size={17} />
                </button>

                <button
                    type="button"
                    className="playback-button"
                    onClick={previous}
                    disabled={isFirst}
                    aria-label="Previous phase"
                    title="Previous phase"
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
                    aria-label="Next phase"
                    title="Next phase"
                >
                    <ChevronRight size={19} />
                </button>

                <button
                    type="button"
                    className="playback-button"
                    onClick={last}
                    disabled={isLast}
                    aria-label="Final state"
                    title="Final state"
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
                    <span>Initial state</span>
                    <span>{Math.round(progress * 100)}%</span>
                    <span>Final hull</span>
                </div>
            </div>
        </section>
    )
}
