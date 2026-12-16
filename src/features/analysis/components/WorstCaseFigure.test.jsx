import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import WorstCaseFigure from './WorstCaseFigure.jsx'

afterEach(cleanup)

describe('WorstCaseFigure', () => {
    it('shows nothing measured until the button is pressed', () => {
        const { container } = render(<WorstCaseFigure sizes={[[4, 6], [8, 12]]} />)
        assert.equal(container.querySelector('table') === null, true)
    })

    it('measures one row per size and respects the bound', () => {
        const { container } = render(<WorstCaseFigure sizes={[[4, 6], [8, 12]]} />)
        fireEvent.click(screen.getByRole('button', { name: 'Run measurement' }))
        assert.equal(container.querySelectorAll('tbody tr').length, 2)
        assert.ok(container.textContent.includes('yes'))
    })
})