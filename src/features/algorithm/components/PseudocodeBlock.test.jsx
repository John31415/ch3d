import { afterEach, describe, it, vi } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, fireEvent, render } from '@testing-library/react'
import PseudocodeBlock from './PseudocodeBlock.jsx'
import { activeLines } from '../activeLines.js'
import { PSEUDOCODE_LINES } from '../pseudocodeLines.js'

afterEach(cleanup)

function activeNumbers(container) {
    return [...container.querySelectorAll('[aria-current="step"]')]
        .map((el) => Number(el.id.replace('pseudocode-line-', '')))
}

describe('PseudocodeBlock', () => {
    it('has the 21 numbered lines of the book', () => {
        assert.equal(PSEUDOCODE_LINES.length, 21)
        PSEUDOCODE_LINES.forEach((line, i) => assert.equal(line.n, i + 1))
        const { container } = render(<PseudocodeBlock />)
        assert.equal(container.querySelectorAll('li.pseudocode-line').length, 21)
        assert.equal(activeNumbers(container).length, 0)
    })

    it('marks the lines of a phase with aria-current', () => {
        const { container } = render(<PseudocodeBlock phaseId="create-new-faces" />)
        assert.deepEqual(activeNumbers(container), [10, 11, 15])
    })

    it('flags line 20 as early in remove-visible-faces', () => {
        const { active, early } = activeLines({ phaseId: 'remove-visible-faces' })
        assert.deepEqual([...active].sort((a, b) => a - b), [8, 20])
        assert.deepEqual([...early], [20])
        const { container } = render(<PseudocodeBlock phaseId="remove-visible-faces" />)
        assert.equal(container.querySelectorAll('.pseudocode-line.is-early').length, 1)
    })

    it('highlights line 3 initially and line 21 at the end', () => {
        const initial = render(<PseudocodeBlock isInitial />)
        assert.deepEqual(activeNumbers(initial.container), [3])
        cleanup()
        const last = render(<PseudocodeBlock phaseId="update-structures" isFinal />)
        assert.deepEqual(activeNumbers(last.container), [16, 17, 18, 19, 21])
    })

    it('marks lines 12 and 13 as not executed with a textual badge', () => {
        const { container } = render(<PseudocodeBlock />)
        const marked = container.querySelectorAll('.pseudocode-line.is-not-executed')
        assert.equal(marked.length, 2)
        assert.ok(container.textContent.includes('not executed'))
    })

    it('shows counters on lines 7, 9 and 17 only when given', () => {
        const without = render(<PseudocodeBlock />)
        assert.equal(without.container.querySelectorAll('.pseudocode-counter').length, 0)
        cleanup()
        const counters = { visibleFaces: 2, horizonEdges: 4, candidates: 56 }
        const { container } = render(<PseudocodeBlock counters={counters} />)
        assert.equal(container.querySelectorAll('.pseudocode-counter').length, 3)
        assert.ok(container.textContent.includes('|Fconflict| = 2'))
        assert.ok(container.textContent.includes('|L| = 4'))
        assert.ok(container.textContent.includes('= 56'))
    })

    it('makes mapped lines clickable only with a handler', () => {
        const plain = render(<PseudocodeBlock />)
        assert.equal(plain.container.querySelectorAll('button').length, 0)
        cleanup()
        const onSelectLine = vi.fn()
        const { container } = render(<PseudocodeBlock onSelectLine={onSelectLine} />)
        // 21 lines minus 3, 6, 12, 13, 14, 21 (no phase of their own)
        assert.equal(container.querySelectorAll('button').length, 15)
        fireEvent.click(container.querySelector('#pseudocode-line-8 button'))
        assert.equal(onSelectLine.mock.calls.length, 1)
        assert.equal(onSelectLine.mock.calls[0][0], 8)
    })
})
