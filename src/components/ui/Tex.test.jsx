import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, cleanup } from '@testing-library/react'
import Tex from './Tex.jsx'

afterEach(cleanup)

describe('Tex', () => {
    it('renders valid TeX with an accessible MathML branch', () => {
        const { container } = render(<Tex>{'x^2'}</Tex>)
        assert.ok(container.querySelector('.katex') !== null)
        assert.ok(container.querySelector('.katex-mathml') !== null)
    })

    it('uses a block element in display mode', () => {
        const { container } = render(<Tex display>{'\\sum_i \\lambda_i'}</Tex>)
        assert.ok(container.querySelector('div.tex-block') !== null)
    })

    it('does not throw on invalid TeX', () => {
        const { container } = render(<Tex>{'\\frac{'}</Tex>)
        assert.ok(container.querySelector('.katex-error') !== null)
    })
})