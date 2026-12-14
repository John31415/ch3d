import { afterEach, describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Algorithm from './Algorithm.jsx'

afterEach(cleanup)

const IDS = [
    'overview', 'variant', 'initialization', 'insertion',
    'conflict-graph', 'update', 'pseudocode', 'invariants',
]

describe('Algorithm page', () => {
    it('renders every section and an index link for each', () => {
        const { container } = render(
            <MemoryRouter><Algorithm /></MemoryRouter>,
        )
        for (const id of IDS) {
            assert.ok(container.querySelector(`section#${id}`) !== null, id)
            assert.ok(
                container.querySelector(`nav a[href*="s=${id}"]`) !== null,
                `index link ${id}`,
            )
        }
    })

    it('shows the variant table, the pseudocode and the stated badge', () => {
        const { container } = render(
            <MemoryRouter><Algorithm /></MemoryRouter>,
        )
        assert.equal(container.querySelectorAll('.variant-table tbody tr').length, 6)
        assert.equal(container.querySelectorAll('li.pseudocode-line').length, 21)
        assert.ok(container.querySelector('.status-badge.is-stated') !== null)
        assert.equal(container.querySelectorAll('.cite.is-missing').length, 0)
    })
})
