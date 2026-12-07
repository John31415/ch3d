import { afterEach, describe, it, vi } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, render } from '@testing-library/react'
import useReducedMotion from './useReducedMotion'

function Probe() {
    return <p>{String(useReducedMotion())}</p>
}

function mockMedia(matches) {
    window.matchMedia = vi.fn().mockReturnValue({
        matches,
        addEventListener: () => {},
        removeEventListener: () => {},
    })
}

describe('useReducedMotion', () => {
    afterEach(() => {
        cleanup()
        delete window.matchMedia
    })

    it('is false when matchMedia is unavailable', () => {
        const { container } = render(<Probe />)
        assert.equal(container.textContent, 'false')
    })

    it('reflects the media query', () => {
        mockMedia(true)
        const { container } = render(<Probe />)
        assert.equal(container.textContent, 'true')
    })
})
