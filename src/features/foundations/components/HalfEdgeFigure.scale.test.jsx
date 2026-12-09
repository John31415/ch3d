import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup } from '@testing-library/react'
import HalfEdgeFigure from './HalfEdgeFigure.jsx'

afterEach(cleanup)

describe('HalfEdgeFigure scale', () => {
    it('draws the hull larger than the old fixed scale of 50 could', () => {
        render(<HalfEdgeFigure />)
        const orbit = screen.getByRole('group', { name: /^Orbit view/ })
        let maxDev = 0
        for (const poly of orbit.querySelectorAll('polygon')) {
            for (const pair of poly.getAttribute('points').split(' ')) {
                const [x, y] = pair.split(',').map(Number)
                maxDev = Math.max(maxDev, Math.abs(x - 180), Math.abs(y - 165))
            }
        }
        assert.ok(maxDev > 80, `max deviation from the center is only ${maxDev.toFixed(1)}`)
    })
})