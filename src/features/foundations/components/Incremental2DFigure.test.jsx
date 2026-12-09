import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import Incremental2DFigure from './Incremental2DFigure.jsx'

afterEach(cleanup)

const rows = () => screen.getAllByRole('row')
const q = () => screen.getByRole('button', { name: /^Candidate point q/ })

describe('Incremental2DFigure', () => {
    it('starts with the worked example: only p3→p1 is visible, value +57', () => {
        render(<Incremental2DFigure />)
        const visible = rows().filter((r) => r.textContent.includes('yes'))
        assert.equal(visible.length, 1)
        assert.ok(visible[0].textContent.includes('p3\u2192p1'))
        assert.ok(visible[0].textContent.includes('+57'))
        assert.ok(screen.getByRole('status').textContent.includes('a1 = p3'))
    })

    it('reports an interior q and marks no edge as visible', () => {
        const { container } = render(<Incremental2DFigure />)
        for (let i = 0; i < 7; i++) fireEvent.keyDown(q(), { key: 'ArrowDown' })
        assert.ok(q().getAttribute('aria-label').includes('(7, 3)'))
        assert.ok(screen.getByRole('status').textContent.includes('inside'))
        assert.equal(container.querySelectorAll('tr.is-visible').length, 0)
    })

    it('inserts q, then undo restores the previous polygon', () => {
        render(<Incremental2DFigure />)
        assert.equal(rows().length, 4) // header + 3 edges
        fireEvent.click(screen.getByRole('button', { name: 'Insert q' }))
        assert.equal(rows().length, 5) // header + 4 edges
        fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
        assert.equal(rows().length, 4)
    })

    it('reset returns to the initial state', () => {
        render(<Incremental2DFigure />)
        fireEvent.click(screen.getByRole('button', { name: 'Insert q' }))
        fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
        assert.equal(rows().length, 4)
        assert.ok(q().getAttribute('aria-label').includes('(7, 10)'))
    })
})