import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import Orientation3DFigure from './Orientation3DFigure.jsx'

afterEach(cleanup)

const status = () => screen.getByRole('status').textContent
const slider = (name) => screen.getByRole('slider', { name })
const button = (name) => screen.getByRole('button', { name })

describe('Orientation3DFigure', () => {
    it('starts with q = (2, 2, 3): orient = +108 on the positive side', () => {
        render(<Orientation3DFigure />)
        assert.ok(status().includes('+108'))
        assert.ok(status().includes('positive side'))
        assert.ok(status().includes('(a, b, c)'))
    })

    it('shows an exact 0 and "coplanar" when q is on the plane', () => {
        render(<Orientation3DFigure />)
        fireEvent.click(button('On plane'))
        assert.ok(status().includes('on the plane (coplanar)'))
        assert.ok(screen.getByRole('img').getAttribute('aria-label').includes('plane itself'))
    })

    it('goes negative below the plane', () => {
        render(<Orientation3DFigure />)
        fireEvent.change(slider('q z coordinate'), { target: { value: '-3' } })
        assert.ok(status().includes('\u2212108'))
        assert.ok(status().includes('negative side'))
    })

    it('swapping b and c reverses the orientation and the sign', () => {
        render(<Orientation3DFigure />)
        fireEvent.click(button('Swap b and c'))
        assert.ok(status().includes('(a, c, b)'))
        assert.ok(status().includes('\u2212108'))
    })

    it('edge-on view is announced; reset restores everything', () => {
        render(<Orientation3DFigure />)
        fireEvent.click(screen.getByRole('checkbox', { name: 'Edge-on view' }))
        assert.ok(screen.getByRole('img').getAttribute('aria-label').includes('edge-on'))
        fireEvent.click(button('Reset'))
        assert.ok(screen.getByRole('img').getAttribute('aria-label').includes('oblique'))
        assert.ok(status().includes('+108'))
    })
})