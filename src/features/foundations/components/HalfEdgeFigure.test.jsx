import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import HalfEdgeFigure from './HalfEdgeFigure.jsx'

afterEach(cleanup)

const status = () => screen.getByRole('status').textContent
const button = (name) => screen.getByRole('button', { name })

describe('HalfEdgeFigure (Fig. 6.1)', () => {
    it('starts on f36:0 with the pointers seen in the reference run', () => {
        render(<HalfEdgeFigure />)
        assert.ok(status().includes('ef36:0'))
        assert.ok(status().includes('nextf36:1'))
        assert.ok(status().includes('twinf87:0'))
        assert.equal(screen.getAllByRole('row').length, 4) // header + 3
    })

    it('twin crosses to the neighbouring face and twice returns to the start', () => {
        render(<HalfEdgeFigure />)
        fireEvent.click(button('e \u2190 twin'))
        assert.ok(status().includes('ef87:0'))
        assert.ok(status().includes('facef87'))
        fireEvent.click(button('e \u2190 twin'))
        assert.ok(status().includes('ef36:0'))
    })

    it('next three times returns to the start', () => {
        render(<HalfEdgeFigure />)
        for (let i = 0; i < 3; i++) fireEvent.click(button('e \u2190 next'))
        assert.ok(status().includes('ef36:0'))
    })

    it('vertex mode walks the star of p4 and closes after its degree', () => {
        render(<HalfEdgeFigure />)
        fireEvent.click(button('Vertex'))
        assert.ok(status().includes('vertexp4'))
        assert.ok(status().includes('degree4'))
        assert.ok(status().includes('ef53:1'))
        fireEvent.click(button('e \u2190 twin.next'))
        assert.ok(status().includes('ef82:1'))
        for (let i = 0; i < 3; i++) fireEvent.click(button('e \u2190 twin.next'))
        assert.ok(status().includes('ef53:1'))
    })

    it('choosing a vertex of degree 9 lists nine half-edges', () => {
        render(<HalfEdgeFigure />)
        fireEvent.click(button('Vertex'))
        fireEvent.change(screen.getByRole('combobox', { name: 'Choose vertex' }), { target: { value: 'p7' } })
        assert.ok(status().includes('degree9'))
        assert.equal(screen.getAllByRole('row').length, 10)
    })

    it('reset returns to face mode on f36:0', () => {
        render(<HalfEdgeFigure />)
        fireEvent.click(button('e \u2190 twin'))
        fireEvent.click(button('Reset'))
        assert.ok(status().includes('ef36:0'))
    })

    it('describes the local diagram for assistive technology', () => {
        render(<HalfEdgeFigure />)
        assert.ok(screen.getByRole('img', { name: /^Local diagram: face f36/ }) !== null)
    })
})