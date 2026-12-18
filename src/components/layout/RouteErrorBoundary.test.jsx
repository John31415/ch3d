import { afterEach, describe, it, vi } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, render } from '@testing-library/react'
import RouteErrorBoundary from './RouteErrorBoundary.jsx'

afterEach(() => { cleanup(); vi.restoreAllMocks() })

function Boom() { throw new Error('boom') }

describe('RouteErrorBoundary', () => {
    it('renders children when nothing fails', () => {
        const view = render(<RouteErrorBoundary><p>ok</p></RouteErrorBoundary>)
        assert.equal(view.queryAllByRole('alert').length, 0)
        assert.equal(view.queryAllByText('ok').length, 1)
    })

    it('shows an alert with a reload button when a child throws', () => {
        vi.spyOn(console, 'error').mockImplementation(() => { })
        const view = render(<RouteErrorBoundary><Boom /></RouteErrorBoundary>)
        assert.equal(view.queryAllByRole('alert').length, 1)
        assert.equal(view.queryAllByRole('button', { name: 'Reload' }).length, 1)
    })
})