import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import BoundsFigure from './BoundsFigure.jsx'

afterEach(cleanup)

const status = () => screen.getByRole('status').textContent
const slider = (name) => screen.getByRole('slider', { name })

describe('BoundsFigure (Fig. 7.1)', () => {
    it('starts with the reference run: h = 16, F = 28, E = 42, Euler 2', () => {
        render(<BoundsFigure />)
        assert.ok(status().includes('vertices h16'))
        assert.ok(status().includes('faces F28'))
        assert.ok(status().includes('edges E42'))
        assert.ok(status().includes('simplicialyes'))
        assert.ok(screen.getByRole('table', { name: /bounds/ }).textContent.includes('2h\u22124 = 28'))
    })

    it('follows n and the seed: n = 4 is a tetrahedron, n = 200 with seed 7 gives h = 37', () => {
        render(<BoundsFigure />)
        fireEvent.change(slider('Number of points n'), { target: { value: '4' } })
        assert.ok(status().includes('vertices h4'))
        assert.ok(status().includes('edges E6'))
        fireEvent.change(slider('Number of points n'), { target: { value: '200' } })
        fireEvent.change(slider('Seed'), { target: { value: '7' } })
        assert.ok(status().includes('vertices h37'))
        assert.ok(status().includes('faces F70'))
        assert.ok(status().includes('edges E105'))
    })

    it('measures the series on demand and draws the chart', () => {
        render(<BoundsFigure />)
        assert.equal(screen.queryAllByRole('img', { name: /^Measured h, F and E/ }).length, 0)
        fireEvent.click(screen.getByRole('button', { name: 'Measure sizes 4 to 200' }))
        assert.ok(screen.getByRole('img', { name: /^Measured h, F and E.*seed 42/ }) !== null)
    })

    it('double counting reaches 84 both by faces and by edges', () => {
        render(<BoundsFigure />)
        fireEvent.change(slider('Groups counted'), { target: { value: '28' } })
        assert.ok(status().includes('count28 \u00d7 3 = 84'))
        fireEvent.click(screen.getByRole('button', { name: 'Count by edges (2 each)' }))
        assert.ok(status().includes('count0 \u00d7 2 = 0'))
        fireEvent.change(slider('Groups counted'), { target: { value: '42' } })
        assert.ok(status().includes('count42 \u00d7 2 = 84'))
        assert.ok(screen.getByRole('img', { name: /84 half-edges.*42 edges counted, 84 half-edges highlighted/ }) !== null)
    })

    it('labels the three panels named in the caption', () => {
        render(<BoundsFigure />)
        assert.ok(screen.getByRole('heading', { name: /^A \u00b7 Measured against the bounds \u00b7 n = 30, seed 42/ }) !== null)
        assert.ok(screen.getByRole('heading', { name: /^B \u00b7/ }) !== null)
        assert.ok(screen.getByRole('heading', { name: /^C \u00b7 Double count on the reference hull/ }) !== null)
    })

    it('zooms the chart to the measured values and back', () => {
        render(<BoundsFigure />)
        assert.equal(screen.queryAllByRole('button', { name: 'Zoom to measured values' }).length, 0)
        fireEvent.click(screen.getByRole('button', { name: 'Measure sizes 4 to 200' }))
        const zoom = screen.getByRole('button', { name: 'Zoom to measured values' })
        fireEvent.click(zoom)
        assert.equal(zoom.getAttribute('aria-pressed'), 'true')
        assert.ok(document.body.textContent.includes('are above this range'))
        fireEvent.click(zoom)
        assert.ok(!document.body.textContent.includes('are above this range'))
    })

    it('gives long slider labels a wider column and keeps short ones as they were', () => {
        render(<BoundsFigure />)
        const cls = (name) => screen.getByRole('slider', { name }).closest('label').className
        assert.ok(cls('Seed').includes('is-wide-label'))
        assert.ok(cls('Groups counted').includes('is-wide-label'))
        assert.ok(!cls('Number of points n').includes('is-wide-label'))
    })
})