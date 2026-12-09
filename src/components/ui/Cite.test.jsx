import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Cite from './Cite.jsx'

afterEach(cleanup)

describe('Cite', () => {
    it('links to the bibliography inside a router', () => {
        render(<MemoryRouter><Cite id="deBerg2008" locator="Thm. 11.1" /></MemoryRouter>)
        const link = screen.getByRole('link', { name: 'de Berg et al., Thm. 11.1' })
        assert.equal(link.getAttribute('href'), '/bibliography?s=deBerg2008')
    })

    it('renders plain text outside a router', () => {
        render(<Cite id="sacks" />)
        assert.equal(screen.queryAllByRole('link').length, 0)
        assert.ok(screen.getByText('Sacks') !== null)
    })

    it('marks an unknown key visibly instead of throwing', () => {
        render(<Cite id="nope" />)
        assert.ok(screen.getByText('[missing citation: nope]') !== null)
    })
})