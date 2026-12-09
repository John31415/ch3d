import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup } from '@testing-library/react'
import Proof from './Proof.jsx'

afterEach(cleanup)

describe('Proof', () => {
    it('is a native disclosure that starts closed', () => {
        const { container } = render(<Proof title="Proof of X"><p>body</p></Proof>)
        assert.ok(screen.getByText('Proof of X') !== null)
        assert.equal(container.querySelector('details').hasAttribute('open'), false)
    })
})