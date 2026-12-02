import { useCallback, useEffect, useMemo, useState } from 'react'
import { HullPlayback } from '../algorithms/convex-hull/playback.js'

export function useHullPlayback(snapshots, intervalMs = 800) {
    const playback = useMemo(
        () => new HullPlayback(snapshots),
        [snapshots],
    )

    const [playbackState, setPlaybackState] = useState(() => ({
        playback,
        currentIndex: 0,
        isPlaying: false,
    }))

    const isCurrentPlayback = playbackState.playback === playback

    const currentIndex = isCurrentPlayback
        ? playbackState.currentIndex
        : 0

    const isPlaying = isCurrentPlayback
        ? playbackState.isPlaying
        : false

    const pause = useCallback(() => {
        playback.pause()
        setPlaybackState({
            playback,
            currentIndex: playback.index,
            isPlaying: false,
        })
    }, [playback])

    const goTo = useCallback((index) => {
        pause()
        const snapshot = playback.goTo(index)
        setPlaybackState({
            playback,
            currentIndex: playback.index,
            isPlaying: false,
        })
        return snapshot
    }, [playback, pause])

    const next = useCallback(() => {
        pause()
        const snapshot = playback.next()
        setPlaybackState({
            playback,
            currentIndex: playback.index,
            isPlaying: false,
        })
        return snapshot
    }, [playback, pause])

    const previous = useCallback(() => {
        pause()
        const snapshot = playback.previous()
        setPlaybackState({
            playback,
            currentIndex: playback.index,
            isPlaying: false,
        })
        return snapshot
    }, [playback, pause])

    const first = useCallback(() => goTo(0), [goTo])

    const last = useCallback(
        () => goTo(playback.length - 1),
        [goTo, playback],
    )

    const play = useCallback(() => {
        playback.play()
        setPlaybackState({
            playback,
            currentIndex: playback.index,
            isPlaying: true,
        })
    }, [playback])

    const togglePlay = useCallback(() => {
        if (isPlaying) {
            pause()
        } else {
            play()
        }
    }, [isPlaying, pause, play])

    // Automatic playback.
    useEffect(() => {
        if (!isPlaying) return

        const timer = setInterval(() => {
            const snapshot = playback.advance()
            if (playback.isLast) {
                playback.pause()
            }

            setPlaybackState({
                playback,
                currentIndex: playback.index,
                isPlaying: !playback.isLast,
            })

            return snapshot
        }, intervalMs)

        return () => clearInterval(timer)
    }, [isPlaying, intervalMs, playback])

    return {
        currentSnapshot: snapshots[currentIndex],
        currentIndex,
        totalSnapshots: snapshots.length,
        progress: playback.progress,
        isPlaying,
        isFirst: playback.isFirst,
        isLast: playback.isLast,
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
