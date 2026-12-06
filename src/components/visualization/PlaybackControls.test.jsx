
import assert from 'node:assert/strict'
import { afterEach, describe, it, vi } from 'vitest'
import {
    cleanup,
    fireEvent,
    render,
    screen,
} from '@testing-library/react'
import PlaybackControls from './PlaybackControls.jsx'

afterEach(() => {
    cleanup()
})

function createPlayback(overrides = {}) {
    return {
        currentIndex: 0,
        totalSnapshots: 4,
        progress: 0,
        isPlaying: false,
        isFirst: true,
        isLast: false,
        currentPhase: null,
        phaseIndex: -1,
        totalPhases: 0,
        phaseProgress: 0,
        first: vi.fn(),
        previous: vi.fn(),
        togglePlay: vi.fn(),
        next: vi.fn(),
        last: vi.fn(),
        goTo: vi.fn(),
        ...overrides,
    }
}

describe('PlaybackControls', () => {
    it('renders the initial algorithm state', () => {
        const playback = createPlayback()

        render(<PlaybackControls playback={playback} />)

        assert.ok(screen.getByText('Algorithm playback'))
        assert.ok(screen.getByText('1 / 4'))
        assert.ok(screen.getByText('ALGORITHM STATE'))
        assert.ok(
            screen.getByRole('heading', {
                name: 'Initial state',
                level: 3,
            }),
        )

        assert.ok(
            screen.getByText(
                'All input points are available. The algorithm will select four points to construct the initial tetrahedron.',
            ),
        )

        assert.equal(screen.queryByRole('progressbar'), null)
    })

    it('renders the current phase information', () => {
        const playback = createPlayback({
            currentIndex: 2,
            currentPhase: {
                label: 'Identify horizon',
                description: 'Find the boundary of visible and non-visible faces.',
            },
            phaseIndex: 2,
            totalPhases: 6,
            phaseProgress: 0.5,
        })

        render(<PlaybackControls playback={playback} />)

        assert.ok(screen.getByText('3 / 4'))
        assert.ok(screen.getByText('CURRENT OPERATION'))
        assert.ok(screen.getByText('Identify horizon'))
        assert.ok(
            screen.getByText(
                'Find the boundary of visible and non-visible faces.',
            ),
        )
        assert.ok(screen.getByText('Phase 3 / 6'))

        const progressbar = screen.getByRole('progressbar')

        assert.equal(progressbar.getAttribute('aria-valuenow'), '50')
        assert.equal(progressbar.getAttribute('aria-valuemin'), '0')
        assert.equal(progressbar.getAttribute('aria-valuemax'), '100')

        assert.equal(
            progressbar.firstElementChild.style.width,
            '50%',
        )
    })

    it('renders a phase with zero progress', () => {
        const playback = createPlayback({
            currentPhase: {
                label: 'Select point',
                description: 'Select the next point to process.',
            },
            phaseIndex: 0,
            totalPhases: 6,
            phaseProgress: 0,
        })

        render(<PlaybackControls playback={playback} />)

        const progressbar = screen.getByRole('progressbar')

        assert.equal(progressbar.getAttribute('aria-valuenow'), '0')
        assert.equal(
            progressbar.firstElementChild.style.width,
            '0%',
        )
    })

    it('renders the execution progress percentage', () => {
        const playback = createPlayback({
            currentIndex: 2,
            progress: 0.666,
        })

        render(<PlaybackControls playback={playback} />)

        assert.ok(screen.getByText('67%'))
    })

    it('disables backward navigation at the first state', () => {
        const playback = createPlayback()

        render(<PlaybackControls playback={playback} />)

        assert.equal(
            screen.getByRole('button', { name: 'Initial state' }).disabled,
            true,
        )
        assert.equal(
            screen.getByRole('button', { name: 'Previous phase' }).disabled,
            true,
        )
    })

    it('enables backward navigation when not at the first state', () => {
        const playback = createPlayback({
            currentIndex: 1,
            isFirst: false,
        })

        render(<PlaybackControls playback={playback} />)

        assert.equal(
            screen.getByRole('button', { name: 'Initial state' }).disabled,
            false,
        )
        assert.equal(
            screen.getByRole('button', { name: 'Previous phase' }).disabled,
            false,
        )
    })

    it('disables forward navigation at the last state', () => {
        const playback = createPlayback({
            currentIndex: 3,
            isLast: true,
        })

        render(<PlaybackControls playback={playback} />)

        assert.equal(
            screen.getByRole('button', { name: 'Next phase' }).disabled,
            true,
        )
        assert.equal(
            screen.getByRole('button', { name: 'Final state' }).disabled,
            true,
        )
    })

    it('enables forward navigation when not at the last state', () => {
        const playback = createPlayback()

        render(<PlaybackControls playback={playback} />)

        assert.equal(
            screen.getByRole('button', { name: 'Next phase' }).disabled,
            false,
        )
        assert.equal(
            screen.getByRole('button', { name: 'Final state' }).disabled,
            false,
        )
    })

    it('calls first when the initial state button is clicked', () => {
        const playback = createPlayback({
            isFirst: false,
        })

        render(<PlaybackControls playback={playback} />)

        fireEvent.click(
            screen.getByRole('button', { name: 'Initial state' }),
        )

        assert.equal(playback.first.mock.calls.length, 1)
    })

    it('calls previous when the previous phase button is clicked', () => {
        const playback = createPlayback({
            isFirst: false,
        })

        render(<PlaybackControls playback={playback} />)

        fireEvent.click(
            screen.getByRole('button', { name: 'Previous phase' }),
        )

        assert.equal(playback.previous.mock.calls.length, 1)
    })

    it('calls next when the next phase button is clicked', () => {
        const playback = createPlayback()

        render(<PlaybackControls playback={playback} />)

        fireEvent.click(
            screen.getByRole('button', { name: 'Next phase' }),
        )

        assert.equal(playback.next.mock.calls.length, 1)
    })

    it('calls last when the final state button is clicked', () => {
        const playback = createPlayback()

        render(<PlaybackControls playback={playback} />)

        fireEvent.click(
            screen.getByRole('button', { name: 'Final state' }),
        )

        assert.equal(playback.last.mock.calls.length, 1)
    })

    it('renders the play button when playback is paused', () => {
        const playback = createPlayback({
            isPlaying: false,
        })

        render(<PlaybackControls playback={playback} />)

        const button = screen.getByRole('button', { name: 'Play' })

        assert.equal(button.disabled, false)

        fireEvent.click(button)

        assert.equal(playback.togglePlay.mock.calls.length, 1)
    })

    it('renders the pause button when playback is active', () => {
        const playback = createPlayback({
            isPlaying: true,
        })

        render(<PlaybackControls playback={playback} />)

        const button = screen.getByRole('button', { name: 'Pause' })

        assert.equal(button.disabled, false)

        fireEvent.click(button)

        assert.equal(playback.togglePlay.mock.calls.length, 1)
    })

    it('disables play at the last state when playback is stopped', () => {
        const playback = createPlayback({
            isLast: true,
            isPlaying: false,
        })

        render(<PlaybackControls playback={playback} />)

        assert.equal(
            screen.getByRole('button', { name: 'Play' }).disabled,
            true,
        )
    })

    it('keeps pause enabled at the last state while playback is active', () => {
        const playback = createPlayback({
            isLast: true,
            isPlaying: true,
        })

        render(<PlaybackControls playback={playback} />)

        assert.equal(
            screen.getByRole('button', { name: 'Pause' }).disabled,
            false,
        )
    })

    it('configures the execution slider using the snapshot count', () => {
        const playback = createPlayback({
            currentIndex: 2,
            totalSnapshots: 5,
        })

        render(<PlaybackControls playback={playback} />)

        const slider = screen.getByRole('slider', {
            name: 'Execution progress',
        })

        assert.equal(slider.min, '0')
        assert.equal(slider.max, '4')
        assert.equal(slider.value, '2')
    })

    it('calls goTo with the selected snapshot index', () => {
        const playback = createPlayback({
            totalSnapshots: 5,
        })

        render(<PlaybackControls playback={playback} />)

        const slider = screen.getByRole('slider', {
            name: 'Execution progress',
        })

        fireEvent.change(slider, {
            target: { value: '3' },
        })

        assert.equal(playback.goTo.mock.calls.length, 1)
        assert.equal(playback.goTo.mock.calls[0][0], 3)
    })
})
