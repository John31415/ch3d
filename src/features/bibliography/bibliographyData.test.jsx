import { afterEach, describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Foundations from '../../pages/Foundations'
import Algorithm from '../../pages/Algorithm'
import Analysis from '../../pages/Analysis'
import Bibliography from '../../pages/Bibliography'
import { references } from '../../content/references.js'
import { pages, usage } from './bibliographyData.js'
import { toBibtex } from './bibtex.js'

const sources = import.meta.glob(['../../**/*.{js,jsx}', '!../../**/*.test.*'], {
    query: '?raw', import: 'default', eager: true,
})

const components = {
    '/foundations': Foundations,
    '/algorithm': Algorithm,
    '/analysis': Analysis,
}

const renderAt = (Page) => render(<MemoryRouter><Page /></MemoryRouter>).container

describe('bibliography', () => {
    afterEach(cleanup)

    it('every cited key in the source code exists', () => {
        const pattern = /(?:<Cite\s+id=["']|\bid:\s*'(?=[\w-]+',\s*locator)|formatCitation\(')([\w-]+)/g
        const keys = Object.values(sources)
            .flatMap((text) => [...text.matchAll(pattern)].map((m) => m[1]))

        assert.ok(keys.length > 0)
        assert.equal(keys.filter((k) => !references[k]).join(), '')
    })

    it.each(Object.keys(components))('usage matches the citations rendered on %s', (path) => {
        const container = renderAt(components[path])
        const found = new Set()

        for (const link of container.querySelectorAll('cite a')) {
            const key = new URLSearchParams(link.getAttribute('href').split('?')[1]).get('s')
            let node = link
            while (node && !(node.id in pages[path].sections)) node = node.parentElement
            if (node) found.add(`${key}:${node.id}`)
        }

        const expected = Object.entries(usage)
            .flatMap(([key, byPage]) => (byPage[path] ?? []).map((id) => `${key}:${id}`))

        assert.equal([...found].sort().join(' '), expected.sort().join(' '))
    })

    it('renders one anchor per reference and only cites read sources', () => {
        const container = renderAt(Bibliography)

        for (const key of Object.keys(references)) {
            assert.ok(container.querySelector(`[id="${key}"]`) !== null, `missing: ${key}`)
        }
        for (const key of Object.keys(usage)) {
            assert.equal(references[key].status, 'read')
        }
    })

    it('builds BibTeX', () => {
        const entry = toBibtex('clarksonShor1989', references.clarksonShor1989)

        assert.ok(entry.startsWith('@article{clarksonShor1989,'))
        assert.ok(entry.includes('author = {K. L. Clarkson and P. W. Shor}'))
        assert.ok(entry.includes('journal = {Discrete \\& Computational Geometry}'))
    })
})
