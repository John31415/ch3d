
import { useCallback, useEffect, useMemo, useState } from 'react'
import { HullPlayback } from '../algorithms/convex-hull/playback.js'

export const EXTERIOR_PHASES = [
    {
        id: 'select-point',
        label: 'Select point',
        description: 'Select the point that will be inserted into the current hull.',
    },
    {
        id: 'detect-visible-faces',
        label: 'Detect visible faces',
        description: 'Identify the faces of the current hull visible from the inserted point.',
    },
    {
        id: 'remove-visible-faces',
        label: 'Remove visible faces',
        description: 'Remove the visible faces from the current hull surface.',
    },
    {
        id: 'identify-horizon',
        label: 'Identify horizon',
        description: 'Determine the boundary edges between visible and non-visible faces.',
    },
    {
        id: 'create-new-faces',
        label: 'Create new faces',
        description: 'Connect the horizon edges to the inserted point, creating new triangular faces.',
    },
    {
        id: 'update-structures',
        label: 'Update structures',
        description: 'Finalize the convex hull and update the conflict graph.',
    },
]

export const INTERIOR_PHASES = [
    {
        id: 'select-point',
        label: 'Select point',
        description: 'Select the point to be processed.',
    },
    {
        id: 'check-visibility',
        label: 'Check visibility',
        description: 'Check whether the point can see any face of the current hull.',
    },
    {
        id: 'process-interior-point',
        label: 'Process point',
        description: 'No visible faces were found. The point is processed without modifying the convex hull.',
    },
]


function getPhases(snapshot) {
    if (!snapshot) return []

    // Initialization snapshots have their own single playback phase.
    if (snapshot.initializationPhase) {
        return [snapshot.initializationPhase]
    }

    // The initial state has no playback phase.
    if (snapshot.step === 0) return []

    return snapshot.inserted
        ? EXTERIOR_PHASES
        : INTERIOR_PHASES
}


export function useHullPlayback(snapshots, intervalMs = 800) {
    const playback = useMemo(
        () => new HullPlayback(snapshots),
        [snapshots],
    )

    const [playbackState, setPlaybackState] = useState(() => ({
        playback,
        currentIndex: 0,
        phaseIndex: -1,
        isPlaying: false,
    }))

    const isCurrentPlayback = playbackState.playback === playback

    const currentIndex = isCurrentPlayback
        ? playbackState.currentIndex
        : 0

    const phaseIndex = isCurrentPlayback
        ? playbackState.phaseIndex
        : -1

    const isPlaying = isCurrentPlayback
        ? playbackState.isPlaying
        : false

    const phases = useMemo(
        () => getPhases(snapshots[currentIndex]),
        [snapshots, currentIndex],
    )

    const currentPhase = phaseIndex >= 0
        ? phases[phaseIndex] ?? null
        : null

    const isFirst = currentIndex === 0 && phaseIndex === -1

    const isLast = currentIndex === snapshots.length - 1 &&
        (snapshots.length === 1 ||
            phaseIndex === phases.length - 1)

    const pause = useCallback(() => {
        playback.pause()

        setPlaybackState({
            playback,
            currentIndex: playback.index,
            phaseIndex,
            isPlaying: false,
        })
    }, [playback, phaseIndex])

    const goTo = useCallback((index) => {
        playback.pause()

        const snapshot = playback.goTo(index)
        const nextPhaseIndex = index === 0
            ? -1
            : getPhases(snapshot).length - 1

        setPlaybackState({
            playback,
            currentIndex: playback.index,
            phaseIndex: nextPhaseIndex,
            isPlaying: false,
        })

        return snapshot
    }, [playback])

    const next = useCallback(() => {
        playback.pause()

        if (isLast) return playback.current

        let nextIndex = currentIndex
        let nextPhaseIndex = phaseIndex

        if (phaseIndex === -1) {
            nextIndex = 1
            nextPhaseIndex = 0
        } else if (phaseIndex < phases.length - 1) {
            nextPhaseIndex++
        } else {
            nextIndex++
            nextPhaseIndex = 0
        }

        const snapshot = playback.goTo(nextIndex)

        setPlaybackState({
            playback,
            currentIndex: nextIndex,
            phaseIndex: nextPhaseIndex,
            isPlaying: false,
        })

        return snapshot
    }, [
        playback,
        currentIndex,
        phaseIndex,
        phases,
        isLast,
    ])

    const previous = useCallback(() => {
        playback.pause()

        if (isFirst) return playback.current

        let previousIndex = currentIndex
        let previousPhaseIndex = phaseIndex

        if (phaseIndex > 0) {
            previousPhaseIndex--
        } else {
            previousIndex--

            previousPhaseIndex = previousIndex === 0
                ? -1
                : getPhases(snapshots[previousIndex]).length - 1
        }

        const snapshot = playback.goTo(previousIndex)

        setPlaybackState({
            playback,
            currentIndex: previousIndex,
            phaseIndex: previousPhaseIndex,
            isPlaying: false,
        })

        return snapshot
    }, [
        playback,
        snapshots,
        currentIndex,
        phaseIndex,
        isFirst,
    ])

    const first = useCallback(
        () => goTo(0),
        [goTo],
    )

    const last = useCallback(
        () => goTo(playback.length - 1),
        [goTo, playback],
    )

    const play = useCallback(() => {
        if (isLast) {
            playback.first()

            setPlaybackState({
                playback,
                currentIndex: 0,
                phaseIndex: -1,
                isPlaying: true,
            })

            playback.play()
            return
        }

        playback.play()

        setPlaybackState({
            playback,
            currentIndex: playback.index,
            phaseIndex,
            isPlaying: true,
        })
    }, [playback, phaseIndex, isLast])

    const togglePlay = useCallback(() => {
        if (isPlaying) {
            pause()
        } else {
            play()
        }
    }, [isPlaying, pause, play])

    // Automatic playback through the phases.
    useEffect(() => {
        if (!isPlaying) return

        const timer = setInterval(() => {
            if (currentIndex === snapshots.length - 1 &&
                phaseIndex === phases.length - 1) {
                playback.pause()

                setPlaybackState({
                    playback,
                    currentIndex,
                    phaseIndex,
                    isPlaying: false,
                })

                return
            }

            let nextIndex = currentIndex
            let nextPhaseIndex = phaseIndex

            if (phaseIndex === -1) {
                nextIndex = 1
                nextPhaseIndex = 0
            } else if (phaseIndex < phases.length - 1) {
                nextPhaseIndex++
            } else {
                nextIndex++
                nextPhaseIndex = 0
            }

            playback.goTo(nextIndex)

            setPlaybackState({
                playback,
                currentIndex: nextIndex,
                phaseIndex: nextPhaseIndex,
                isPlaying: true,
            })
        }, intervalMs)

        return () => clearInterval(timer)
    }, [
        isPlaying,
        intervalMs,
        playback,
        snapshots.length,
        currentIndex,
        phaseIndex,
        phases,
    ])

    return {
        currentSnapshot: snapshots[currentIndex],
        currentIndex,
        totalSnapshots: snapshots.length,
        progress: playback.progress,

        currentPhase,
        phaseIndex,
        totalPhases: phases.length,
        phaseProgress: phases.length > 0
            ? (phaseIndex + 1) / phases.length
            : 0,

        isPlaying,
        isFirst,
        isLast,

        next,
        previous,
        goTo,
        first,
        last,
        play,
        pause,
        togglePlay,
    }
}
