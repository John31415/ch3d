import { afterEach, describe, it, vi } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Home from './Home'
import { TABLE_SIZES } from '../features/home/homeData.js'

function renderHome() {
    window.matchMedia = vi.fn().mockReturnValue({
        matches: true,
        addEventListener: () => {},
        removeEventListener: () => {},
    })
    return render(
        <MemoryRouter>
            <Home />
        </MemoryRouter>,
    )
}

describe('Home', () => {
    afterEach(() => {
        cleanup()
        delete window.matchMedia
    })

    it('has a single level-one heading', () => {
        renderHome()
        assert.equal(screen.getAllByRole('heading', { level: 1 }).length, 1)
    })

    it('links "View in 3D" to the laboratory', () => {
        renderHome()
        const link = screen.getByRole('link', { name: 'View in 3D' })
        assert.equal(link.getAttribute('href'), '/laboratory')
    })

    it('shows one measured row per table size with the real n=30 values', () => {
        const { container } = renderHome()
        const rows = container.querySelectorAll('tbody tr')
        assert.equal(rows.length, TABLE_SIZES.length)

        const cells = [...rows[1].children].map((cell) => cell.textContent)
        assert.deepEqual(cells, ['30', '16', '28', '42', '95', '28', '42', '160'])
    })

    it('labels measurements and cited bounds separately', () => {
        renderHome()
        assert.ok(screen.getByText('Experimental') !== null)
        assert.ok(screen.getByText('Cited: de Berg et al., ch. 11') !== null)
    })

    it('links the three levels with ?s= and never with #', () => {
        const { container } = renderHome()
        const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))

        assert.ok(hrefs.every((href) => !href.startsWith('#')))
        assert.ok(hrefs.includes('/foundations?s=convex-hull'))
        assert.ok(hrefs.includes('/algorithm?s=overview'))
        assert.ok(hrefs.includes('/analysis'))
    })
})
