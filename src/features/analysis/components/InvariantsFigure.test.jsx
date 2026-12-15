import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import InvariantsFigure from './InvariantsFigure.jsx'

afterEach(cleanup)

describe('InvariantsFigure', () => {
    it('shows no verdict until the check is run', () => {
        const { container } = render(<InvariantsFigure />)
        assert.ok(container.textContent.includes('Press the button'))
        assert.equal(container.querySelector('table') === null, true)
    })

    it('verifies all 27 stages for n=30, seed 42', () => {
        const { container } = render(<InvariantsFigure />)
        fireEvent.click(screen.getByRole('button', { name: 'Verify all stages' }))
        assert.equal(container.querySelectorAll('tbody tr').length, 27)
        assert.ok(container.textContent.includes('all stages valid'))
        assert.equal(container.textContent.includes('FAILS'), false)
    })
})