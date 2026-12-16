import assert from 'node:assert/strict'
import { afterEach, test } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ConflictCostSection from './ConflictCostSection.jsx'

afterEach(cleanup)

test('renders section 04 with Theorem 9.15 and Lemma 11.6', () => {
  const { container } = render(<MemoryRouter><ConflictCostSection /></MemoryRouter>)
  const text = container.textContent
  assert.equal(container.querySelectorAll('#conflict-cost').length, 1)
  assert.equal(text.includes('Configuration space bound'), true)
  assert.equal(text.includes('Expected size of the candidate sets'), true)
  assert.equal(container.querySelectorAll('.katex-error').length, 0)
})
