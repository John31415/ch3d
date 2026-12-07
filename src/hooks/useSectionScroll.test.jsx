import { afterEach, beforeEach, describe, it, vi } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import useSectionScroll, { sectionPath } from './useSectionScroll'

function Page() {
    useSectionScroll()
    return (
        <section id="visibility">
            <h2>Visibility</h2>
        </section>
    )
}

function renderAt(url) {
    return render(
        <MemoryRouter initialEntries={[url]}>
            <Page />
        </MemoryRouter>,
    )
}

describe('useSectionScroll', () => {
    let scrollSpy

    beforeEach(() => {
        scrollSpy = vi.fn()
        Element.prototype.scrollIntoView = scrollSpy
    })

    afterEach(() => {
        cleanup()
        delete Element.prototype.scrollIntoView
    })

    it('builds deep links with ?s=', () => {
        assert.equal(sectionPath('/foundations', 'visibility'), '/foundations?s=visibility')
    })

    it('scrolls to the section named by ?s= and focuses it', () => {
        renderAt('/foundations?s=visibility')

        assert.equal(scrollSpy.mock.calls.length, 1)
        const target = document.getElementById('visibility')
        assert.ok(document.activeElement === target)
        assert.equal(target.getAttribute('tabindex'), '-1')
    })

    it('does nothing without ?s=', () => {
        renderAt('/foundations')
        assert.equal(scrollSpy.mock.calls.length, 0)
    })

    it('ignores an unknown section id without throwing', () => {
        renderAt('/foundations?s=does-not-exist')
        assert.equal(scrollSpy.mock.calls.length, 0)
    })

    it('uses instant scrolling when reduced motion is preferred', () => {
        window.matchMedia = vi.fn().mockReturnValue({ matches: true })
        renderAt('/foundations?s=visibility')
        delete window.matchMedia

        assert.equal(scrollSpy.mock.calls[0][0].behavior, 'auto')
    })
})
