import assert from 'node:assert/strict'
import { afterEach, test } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import ConflictRatioFigure from './ConflictRatioFigure.jsx'
import { measureRun, summarize } from '../conflictMeasure.js'

afterEach(cleanup)

const average = (shape) =>
    Math.round(summarize(shape, 25, Array.from({ length: 10 }, (_, i) => measureRun(shape, 25, i + 1))).mean)

test('reproduces the recorded means for n = 25', () => {
    assert.equal(average('ball'), 419)
    assert.equal(average('sphere'), 513)
})

test('measures on demand and fills the table', async () => {
    const { container } = render(<ConflictRatioFigure baseSizes={[25]} />)
    fireEvent.click(screen.getByRole('button', { name: 'Measure' }))
    await waitFor(() => assert.equal(container.querySelectorAll('tbody tr').length, 2))
})
