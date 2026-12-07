import { afterEach, describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, render } from '@testing-library/react'
import usePageTitle, { formatTitle } from './usePageTitle'
import { DEFAULT_TITLE } from '../routes'

function Probe({ title }) {
    usePageTitle(title)
    return null
}

describe('usePageTitle', () => {
    afterEach(() => {
        cleanup()
        document.title = ''
    })

    it('formats a section title with the site name', () => {
        assert.equal(formatTitle('Foundations'), 'Foundations · CH3D')
    })

    it('falls back to the default title', () => {
        assert.equal(formatTitle(null), DEFAULT_TITLE)
    })

    it('updates document.title when the title changes', () => {
        const { rerender } = render(<Probe title="Algorithm" />)
        assert.equal(document.title, 'Algorithm · CH3D')

        rerender(<Probe title="Analysis" />)
        assert.equal(document.title, 'Analysis · CH3D')
    })
})
