import assert from 'node:assert/strict'
import { describe, it } from 'vitest'
import { HullPlayback } from './playback.js'

describe('playback', () => {
    it('manages snapshot navigation, playback state, boundary conditions, and invalid index errors', () => {
        const snapshots = [
            { step: 0 },
            { step: 1 },
            { step: 2 },
            { step: 3 },
        ]

        const playback = new HullPlayback(snapshots)

        assert.equal(playback.current.step, 0)
        assert.equal(playback.index, 0)
        assert.equal(playback.length, 4)
        assert.equal(playback.isFirst, true)
        assert.equal(playback.progress, 0)

        // Forward navigation.
        assert.equal(playback.next().step, 1)
        assert.equal(playback.next().step, 2)

        // Backward navigation.
        assert.equal(playback.previous().step, 1)

        // Direct navigation.
        assert.equal(playback.goTo(3).step, 3)
        assert.equal(playback.isLast, true)
        assert.equal(playback.progress, 1)

        // Boundary behavior.
        assert.equal(playback.next().step, 3)
        assert.equal(playback.previous().step, 2)

        // Playback control.
        playback.play()
        assert.equal(playback.playing, true)

        assert.equal(playback.advance().step, 3)
        assert.equal(playback.advance().step, 3)
        assert.equal(playback.playing, false)

        // Restart after reaching the end.
        playback.play()
        assert.equal(playback.current.step, 0)
        assert.equal(playback.playing, true)

        // Pause.
        playback.pause()
        assert.equal(playback.playing, false)
        assert.equal(playback.advance().step, 0)

        // Invalid indices.
        assert.throws(() => playback.goTo(-1), RangeError)
        assert.throws(() => playback.goTo(4), RangeError)
        assert.throws(() => playback.goTo(1.5), TypeError)
    })
})