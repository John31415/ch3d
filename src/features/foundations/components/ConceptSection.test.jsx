import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup } from '@testing-library/react'
import ConceptSection from './ConceptSection.jsx'

afterEach(cleanup)

describe('ConceptSection', () => {
    it('keeps the original props working', () => {
        const { container } = render(
            <ConceptSection id="x" number="01" title="T" description="D">
                <p>body</p>
            </ConceptSection>,
        )
        assert.ok(container.querySelector('section#x') !== null)
        assert.ok(screen.getByRole('heading', { level: 2, name: 'T' }) !== null)
        assert.ok(screen.getByText('D') !== null)
        assert.ok(screen.getByText('body') !== null)
    })

    it('renders optional status and why-it-matters', () => {
        render(
            <ConceptSection id="y" number="02" title="T2" status="cited" why="Because.">
                <p>b</p>
            </ConceptSection>,
        )
        assert.ok(screen.getByText('Cited') !== null)
        assert.ok(screen.getByRole('complementary') !== null)
    })

    it('keeps aside inside the main block and wide after it, in reading order', () => {
        const { container } = render(
            <ConceptSection
                id="z" number="03" title="T3"
                aside={<span>the figure</span>}
                wide={<span>the proof</span>}
            >
                <p>body</p>
            </ConceptSection>,
        )
        const section = container.querySelector('section#z')
        assert.ok(section.querySelector('.concept-main.has-aside > .concept-text') !== null)
        assert.ok(section.querySelector('.concept-main > .concept-aside') !== null)
        const order = [...section.children].map((el) => el.className.split(' ')[0])
        assert.ok(order.indexOf('concept-main') < order.indexOf('concept-wide'))
    })
})