import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import ConvexCombinationFigure from './ConvexCombinationFigure.jsx'

afterEach(cleanup)

const status = () => screen.getByRole('status').textContent

describe('ConvexCombinationFigure', () => {
    it('starts with h = 5 and exact weights for q = (5, 5)', () => {
        render(<ConvexCombinationFigure />)
        assert.ok(status().includes('25/57'))
        assert.ok(status().includes('4/19'))
        assert.ok(status().includes('inside'))
    })

    it('moves q with the keyboard and reports a separating edge outside', () => {
        render(<ConvexCombinationFigure />)
        const q = () => screen.getByRole('button', { name: /^Test point q/ })
        for (let i = 0; i < 5; i++) {
            fireEvent.keyDown(q(), { key: 'ArrowRight' })
            fireEvent.keyDown(q(), { key: 'ArrowUp' })
        }
        assert.ok(q().getAttribute('aria-label').includes('(10, 10)'))
        assert.ok(status().includes('outside'))
        assert.ok(status().includes('p3 → p4'))
    })

    it('reset restores the initial state', () => {
        render(<ConvexCombinationFigure />)
        fireEvent.keyDown(screen.getByRole('button', { name: /^Test point q/ }), { key: 'ArrowLeft' })
        fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
        assert.ok(screen.getByRole('button', { name: /^Test point q at \(5, 5\)/ }) !== null)
    })
})