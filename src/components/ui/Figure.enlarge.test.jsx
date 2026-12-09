import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import HullVisibilityFigure from '../../features/foundations/components/HullVisibilityFigure.jsx'
import HalfEdgeFigure from '../../features/foundations/components/HalfEdgeFigure.jsx'

afterEach(cleanup)

const status = () => screen.getByRole('status').textContent
const enlarge = () => screen.getByRole('button', { name: 'Enlarge figure' })

describe('Figure enlarge control', () => {
    it('opens a dialog and closes it with Esc, the button and the backdrop', () => {
        render(<HullVisibilityFigure />)
        assert.equal(screen.queryAllByRole('dialog').length, 0)

        fireEvent.click(enlarge())
        const dialog = screen.getByRole('dialog', { name: /enlarged/ })
        assert.ok(dialog.getAttribute('aria-modal') === 'true')
        fireEvent.keyDown(dialog, { key: 'Escape' })
        assert.equal(screen.queryAllByRole('dialog').length, 0)

        fireEvent.click(enlarge())
        fireEvent.click(screen.getByRole('button', { name: 'Close enlarged figure' }))
        assert.equal(screen.queryAllByRole('dialog').length, 0)

        fireEvent.click(enlarge())
        fireEvent.click(document.querySelector('.figure-backdrop'))
        assert.equal(screen.queryAllByRole('dialog').length, 0)
    })

    it('keeps the state of the figure while enlarged and after closing', () => {
        render(<HullVisibilityFigure />)
        fireEvent.change(screen.getByRole('slider', { name: 'q azimuth' }), { target: { value: '180' } })
        fireEvent.change(screen.getByRole('slider', { name: 'q distance' }), { target: { value: '3' } })
        assert.ok(status().includes('11 of 28'))

        fireEvent.click(enlarge())
        assert.equal(screen.getAllByRole('status').length, 1)
        assert.ok(status().includes('11 of 28'))

        fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
        assert.ok(status().includes('11 of 28'))
    })

    it('returns focus to the Enlarge button when it closes', () => {
        render(<HalfEdgeFigure />)
        fireEvent.click(enlarge())
        assert.ok(document.activeElement === screen.getByRole('button', { name: 'Close enlarged figure' }))
        fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
        assert.ok(document.activeElement === enlarge())
    })

    it('the enlarged half-edge figure is still interactive', () => {
        render(<HalfEdgeFigure />)
        fireEvent.click(enlarge())
        fireEvent.click(screen.getByRole('button', { name: 'e \u2190 twin' }))
        assert.ok(status().includes('ef87:0'))
    })
})