import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import HullVisibilityFigure from './HullVisibilityFigure.jsx'

afterEach(cleanup)

const status = () => screen.getByRole('status').textContent
const slider = (name) => screen.getByRole('slider', { name })

describe('HullVisibilityFigure', () => {
    it('starts with q = centroid + 2·(1, 0, 0): 7 of 28 faces visible', () => {
        render(<HullVisibilityFigure />)
        assert.ok(status().includes('7 of 28'))
    })

    it('follows the sliders: azimuth 180 and distance 3 gives 11 of 28', () => {
        render(<HullVisibilityFigure />)
        fireEvent.change(slider('q azimuth'), { target: { value: '180' } })
        fireEvent.change(slider('q distance'), { target: { value: '3' } })
        assert.ok(status().includes('11 of 28'))
    })

    it('inspecting a face shows its orient value and verdict', () => {
        render(<HullVisibilityFigure />)
        fireEvent.change(screen.getByRole('combobox', { name: 'Inspect face' }), {
            target: { value: 'f36' },
        })
        assert.ok(status().includes('f36 (p3, p6, p12)'))
        assert.ok(/orient\(a,b,c,q\)(\+|\u2212)\d\.\d{3} \u2192 (visible|not visible)/.test(status()))
    })

    it('the orbit view rotates with the keyboard and reset restores the state', () => {
        render(<HullVisibilityFigure />)
        const orbit = screen.getByRole('group', { name: /^Orbit view/ })
        fireEvent.keyDown(orbit, { key: 'ArrowRight' })
        fireEvent.change(slider('q distance'), { target: { value: '3' } })
        fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
        assert.ok(status().includes('7 of 28'))
    })

    it('describes the view from q for assistive technology', () => {
        render(<HullVisibilityFigure />)
        assert.ok(screen.getByRole('img', { name: /the 7 visible faces/ }) !== null)
    })
})