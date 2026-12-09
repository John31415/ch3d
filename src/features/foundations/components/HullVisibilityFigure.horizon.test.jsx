import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import HullVisibilityFigure from './HullVisibilityFigure.jsx'

afterEach(cleanup)

const status = () => screen.getByRole('status').textContent
const rows = () => screen.getAllByRole('row')

describe('HullVisibilityFigure with showHorizon (Fig. 5.1)', () => {
    it('lists the 7 horizon edges of the reference case in cycle order', () => {
        render(<HullVisibilityFigure showHorizon />)
        assert.ok(status().includes('horizon edges7'))
        assert.equal(rows().length, 8) // header + 7
        assert.ok(rows()[1].textContent.includes('p4\u2192p9'))
        assert.ok(rows()[2].textContent.includes('p9\u2192p19'))
    })

    it('starts on edge 1 and clicking edge 3 reads its new face', () => {
        render(<HullVisibilityFigure showHorizon />)
        assert.equal(rows()[1].getAttribute('aria-current'), 'true')
        fireEvent.click(screen.getByRole('button', { name: 'Horizon edge 3' }))
        assert.equal(rows()[3].getAttribute('aria-current'), 'true')
        assert.ok(status().includes('edge 3p19\u2192p29'))
        assert.ok(status().includes('new face(p19, p29, q)'))
    })

    it('the slider and the next button walk the cycle, and wrap around', () => {
        render(<HullVisibilityFigure showHorizon />)
        fireEvent.change(screen.getByRole('slider', { name: 'Walk along the horizon' }), {
            target: { value: '7' },
        })
        assert.equal(rows()[7].getAttribute('aria-current'), 'true')
        fireEvent.click(screen.getByRole('button', { name: 'Next horizon edge' }))
        assert.equal(rows()[1].getAttribute('aria-current'), 'true')
    })

    it('describes the ring for assistive technology', () => {
        render(<HullVisibilityFigure showHorizon />)
        assert.ok(screen.getByRole('img', { name: /^Horizon cycle of 7 edges: p4, p9/ }) !== null)
    })

    it('reset returns to the first edge', () => {
        render(<HullVisibilityFigure showHorizon />)
        fireEvent.click(screen.getByRole('button', { name: 'Horizon edge 5' }))
        fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
        assert.equal(rows()[1].getAttribute('aria-current'), 'true')
    })

    it('Fig. 4.1 (without showHorizon) has no table and no walk controls', () => {
        render(<HullVisibilityFigure />)
        assert.equal(screen.queryAllByRole('table').length, 0)
        assert.equal(screen.queryAllByRole('slider', { name: 'Walk along the horizon' }).length, 0)
    })
})