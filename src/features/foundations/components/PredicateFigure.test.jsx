import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import PredicateFigure from './PredicateFigure.jsx'

afterEach(cleanup)

const status = () => screen.getByRole('status').textContent
const choose = (value) =>
    fireEvent.change(screen.getByRole('combobox', { name: 'Example' }), { target: { value } })

describe('PredicateFigure (Fig. 8.1)', () => {
    it('the control example agrees with the exact sign', () => {
        render(<PredicateFigure />)
        assert.ok(status().includes('verdictagree'))
    })

    it('MISS_ZERO: exact sign +1, float sign 0, visible exactly but not by float', () => {
        render(<PredicateFigure />)
        choose('zero')
        assert.ok(status().includes('float sign0'))
        assert.ok(status().includes('exact sign+1'))
        assert.ok(status().includes('visible by floatno'))
        assert.ok(status().includes('visible exactlyyes'))
    })

    it('MISS_COPLANAR: exact sign 0 and the verdict is not agreement', () => {
        render(<PredicateFigure />)
        choose('coplanar')
        assert.ok(status().includes('exact sign0'))
        assert.ok(!status().includes('verdictagree'))
    })

    it('MISS_OPPOSITE: float +1 against exact \u22121', () => {
        render(<PredicateFigure />)
        choose('opposite')
        assert.ok(status().includes('float sign+1'))
        assert.ok(status().includes('exact sign\u22121'))
        assert.ok(status().includes('verdictopposite signs'))
    })

    it('measures the sweep on demand: 13 rows and a chart', () => {
        render(<PredicateFigure />)
        assert.equal(screen.queryAllByRole('table', { name: 'Sign mismatches by distance' }).length, 0)
        fireEvent.click(screen.getByRole('button', { name: 'Measure k = 40 to 52' }))
        const table = screen.getByRole('table', { name: 'Sign mismatches by distance' })
        assert.equal(table.querySelectorAll('tbody tr').length, 13)
        assert.ok(screen.getByRole('img', { name: /^Share of sign mismatches/ }) !== null)
    })

    it('lists the 8 degenerate inputs', () => {
        render(<PredicateFigure />)
        const table = screen.getByRole('table', { name: 'Output of the algorithm on degenerate inputs' })
        assert.equal(table.querySelectorAll('tbody tr').length, 8)
    })
})