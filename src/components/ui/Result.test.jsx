import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup } from '@testing-library/react'
import Theorem from './Theorem.jsx'
import Lemma from './Lemma.jsx'

afterEach(cleanup)

describe('Result', () => {
    it('renders label, status, hypothesis, statement and source', () => {
        const { container } = render(
            <Theorem
                number="11.1"
                status="proved"
                hypothesis="general position"
                source={{ id: 'deBerg2008', locator: 'ch. 11.1' }}
                proof={<p>by Euler</p>}
            >
                <p>statement text</p>
            </Theorem>,
        )
        assert.ok(screen.getByText('Theorem 11.1') !== null)
        assert.ok(screen.getByText('Proved here') !== null)
        assert.ok(screen.getByText('statement text') !== null)
        assert.ok(container.textContent.includes('general position'))
        assert.ok(container.textContent.includes('de Berg et al., ch. 11.1'))
        assert.equal(container.querySelector('.cite.is-missing') === null, true)
    })

    it('keeps the proof closed and omits absent parts', () => {
        const { container } = render(<Lemma><p>s</p></Lemma>)
        assert.equal(container.querySelector('details') === null, true)
        assert.equal(container.querySelector('.result-hypothesis') === null, true)
        assert.ok(screen.getByText('Lemma') !== null)
    })

    it('starts with the proof collapsed', () => {
        const { container } = render(<Lemma number="1" proof={<p>p</p>}><p>s</p></Lemma>)
        assert.equal(container.querySelector('details').hasAttribute('open'), false)
    })
})