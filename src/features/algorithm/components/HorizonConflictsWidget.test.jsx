import { afterEach, describe, it, expect } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { computeConvexHull3D } from '../../../algorithms/convex-hull/algorithm.js'
import { horizonConflicts } from '../../../algorithms/convex-hull/horizonConflicts.js'
import { createSeededRandom, generateRandomPointCloud } from '../../../algorithms/geometry/pointCloud.js'
import HorizonConflictsWidget from './HorizonConflictsWidget.jsx'

afterEach(() => cleanup())

const { snapshots } = computeConvexHull3D(
    generateRandomPointCloud(30, { random: createSeededRandom(42) }),
    { random: createSeededRandom(42 ^ 0x9E3779B9) },
)
const k = snapshots.findIndex((s, i) => i > 0 && s.inserted === true && !s.initializationPhase)
const edges = horizonConflicts(snapshots[k], snapshots[k - 1])

describe('HorizonConflictsWidget', () => {
    it('lists one button per horizon edge', () => {
        render(<HorizonConflictsWidget snapshot={snapshots[k]} previousSnapshot={snapshots[k - 1]} />)
        expect(screen.getAllByRole('button').length).toBe(edges.length)
        expect(edges.length).toBe(snapshots[k].horizon.length)
    })

    it('marks the first edge as selected and changes on click', () => {
        render(<HorizonConflictsWidget snapshot={snapshots[k]} previousSnapshot={snapshots[k - 1]} />)
        const buttons = screen.getAllByRole('button')
        expect(buttons[0].getAttribute('aria-pressed')).toBe('true')
        fireEvent.click(buttons[1])
        expect(buttons[1].getAttribute('aria-pressed')).toBe('true')
        expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    })

    it('shows a note for a state without horizon', () => {
        render(<HorizonConflictsWidget snapshot={snapshots[0]} previousSnapshot={null} />)
        expect(screen.queryAllByRole('note').length).toBe(1)
        expect(screen.queryAllByRole('button').length).toBe(0)
    })

    it('the new list is a subset of the tested points for every edge', () => {
        for (const e of edges) {
            expect(e.newList.every((id) => e.candidates.includes(id))).toBe(true)
        }
    })
})