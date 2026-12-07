import { afterEach, describe, it, vi } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import HeroHull from './HeroHull'
import { HERO_VIEW, projectHull } from './heroProjection.js'
import { HERO_SIZE, runSeeded } from './homeData.js'

const snapshot = runSeeded(HERO_SIZE).snapshots.at(-1)

function mockReducedMotion(matches) {
    window.matchMedia = vi.fn().mockReturnValue({
        matches,
        addEventListener: () => {},
        removeEventListener: () => {},
    })
}

describe('HeroHull', () => {
    afterEach(() => {
        cleanup()
        delete window.matchMedia
    })

    it('exposes the figure as an image described with the real counts', () => {
        mockReducedMotion(true)
        render(<HeroHull snapshot={snapshot} />)

        const label = screen.getByRole('img').getAttribute('aria-label')
        assert.ok(label.includes('30 random points'))
        assert.ok(label.includes('16 vertices'))
        assert.ok(label.includes('28 triangular faces'))
        assert.ok(label.includes('42 edges'))
    })

    it('draws the front faces, every edge and every point', () => {
        mockReducedMotion(true)
        const { container } = render(<HeroHull snapshot={snapshot} />)
        const scene = projectHull(snapshot, HERO_VIEW)

        assert.equal(container.querySelectorAll('polygon').length, scene.faces.length)
        assert.equal(container.querySelectorAll('.hero-hull-edges line').length, 42)
        assert.equal(container.querySelectorAll('.hero-hull-edges line.is-hidden').length,
            scene.edges.filter((e) => e.hidden).length)
        assert.equal(container.querySelectorAll('.hero-hull-vertices circle').length, 16)
        assert.equal(container.querySelectorAll('.hero-hull-interior circle').length, 14)
    })

    it('has no pause control and stays still under reduced motion', () => {
        mockReducedMotion(true)
        render(<HeroHull snapshot={snapshot} />)
        assert.ok(screen.queryByRole('button') === null)
    })

    it('lets the user pause and resume the rotation', () => {
        render(<HeroHull snapshot={snapshot} />)
        const button = screen.getByRole('button', { name: 'Pause rotation' })
        assert.equal(button.getAttribute('aria-pressed'), 'false')

        fireEvent.click(button)
        const resume = screen.getByRole('button', { name: 'Resume rotation' })
        assert.equal(resume.getAttribute('aria-pressed'), 'true')
    })
})
