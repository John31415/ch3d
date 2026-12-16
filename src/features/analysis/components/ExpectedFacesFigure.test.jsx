import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import ExpectedFacesFigure from './ExpectedFacesFigure.jsx'

afterEach(cleanup)

describe('ExpectedFacesFigure', () => {
    it('shows no table until sampled', () => {
        const { container } = render(<ExpectedFacesFigure />)
        assert.equal(container.querySelector('table') === null, true)
        assert.ok(container.textContent.includes('Press the button'))
    })

    it('samples and reports the mean within the bound', () => {
        const { container } = render(<ExpectedFacesFigure />)
        fireEvent.click(screen.getByRole('button', { name: 'Sample random orders' }))
        assert.equal(container.querySelector('table') !== null, true)
        assert.ok(container.textContent.includes('160'))
        assert.equal(container.textContent.includes('NO'), false)
    }, 30000)
})