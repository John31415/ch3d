import { afterEach, describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Foundations from './Foundations'
import Algorithm from './Algorithm'

const pages = [
    ['Foundations', Foundations, '/foundations'],
    ['Algorithm', Algorithm, '/algorithm'],
]

describe.each(pages)('%s section index', (_name, Page, path) => {
    afterEach(cleanup)

    it('links with ?s= (never #) to ids that exist on the page', () => {
        const { container } = render(
            <MemoryRouter>
                <Page />
            </MemoryRouter>,
        )

        const links = [...container.querySelectorAll('nav a')]
        assert.ok(links.length > 0)

        for (const link of links) {
            const href = link.getAttribute('href')
            assert.ok(!href.startsWith('#'), `hash link: ${href}`)
            assert.ok(href.startsWith(`${path}?s=`), `unexpected href: ${href}`)

            const id = new URLSearchParams(href.split('?')[1]).get('s')
            assert.ok(
                container.querySelector(`[id="${id}"]`) !== null,
                `missing target: ${id}`,
            )
        }
    })
})
