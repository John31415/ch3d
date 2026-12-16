import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ResultsTable from './ResultsTable.jsx'
import { resultsMap } from '../resultsMap.js'

afterEach(cleanup)

const renderTable = (props) =>
    render(<MemoryRouter><ResultsTable {...props} /></MemoryRouter>)

describe('ResultsTable', () => {
    it('renders one row per result', () => {
        const { container } = renderTable({ sectionPaths: {} })
        assert.equal(container.querySelectorAll('tbody tr').length, resultsMap.length)
    })

    it('links only results whose section exists', () => {
        const { container } = renderTable({ sectionPaths: { bounds: '/foundations' } })
        const linked = resultsMap.filter((r) => r.section === 'bounds').length
        const row = container.querySelector('[data-row="euler"] th a')
        assert.equal(row !== null, true)
        assert.equal(container.querySelector('[data-row="lemma-11-3"] th a') === null, true)
        assert.equal(container.querySelectorAll('tbody th a').length, linked)
    })

    it('shows dependencies by short label and marks a pending source', () => {
        const { container } = renderTable({ sectionPaths: {} })
        const deps = container.querySelector('[data-row="thm-11-7"] .results-deps').textContent
        assert.ok(deps.includes('Lemma 11.3') && deps.includes('Lemma 11.6'))
    })

    it('marks a pending source', () => {
        const rows = [{ id: 'x', label: 'X', status: 'cited', hypothesis: 'h', source: null,
            pending: true, dependsOn: [], section: 'none' }]
        const { container } = renderTable({ rows, sectionPaths: {} })
        assert.equal(container.textContent.includes('Source pending'), true)
    })

    it('has no unknown citation or status markers', () => {
        const { container } = renderTable({ sectionPaths: {} })
        assert.equal(container.querySelector('.cite.is-missing') === null, true)
        assert.equal(container.querySelector('.status-badge.is-unknown') === null, true)
    })
})