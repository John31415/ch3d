import assert from 'node:assert/strict'
import { afterEach, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AssemblySection from './AssemblySection.jsx'
import LowerBoundSection from './LowerBoundSection.jsx'

afterEach(cleanup)

const has = (container, text) => container.textContent.includes(text)

test('renders sections 05 and 06 without KaTeX errors', () => {
  const { container } = render(<MemoryRouter><AssemblySection /><LowerBoundSection /></MemoryRouter>)
  assert.equal(container.querySelectorAll('#assembly, #lower-bound').length, 2)
  assert.equal(container.querySelectorAll('.katex-error').length, 0)
  assert.equal(has(container, '1, 2, 4, 7, 9'), true)
})

test('the figure sorts new input and rejects repeats', () => {
  const { container } = render(<MemoryRouter><LowerBoundSection /></MemoryRouter>)
  const input = screen.getByRole('textbox')
  const button = screen.getByRole('button', { name: 'Build hull' })
  fireEvent.change(input, { target: { value: '30 10 40 20' } })
  fireEvent.click(button)
  assert.equal(has(container, '10, 20, 30, 40'), true)
  fireEvent.change(input, { target: { value: '1 1 2 3' } })
  fireEvent.click(button)
  assert.equal(has(container, 'not all distinct'), true)
})
