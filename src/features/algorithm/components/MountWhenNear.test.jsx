import { afterEach, describe, it, vi } from 'vitest'
import assert from 'node:assert/strict'
import { act, cleanup, render } from '@testing-library/react'
import MountWhenNear from './MountWhenNear.jsx'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

describe('MountWhenNear', () => {
    it('shows the fallback until the placeholder is near', () => {
        let notify
        class FakeObserver {
            constructor(callback) { notify = callback }
            observe() { }
            disconnect() { }
        }
        vi.stubGlobal('IntersectionObserver', FakeObserver)
        const view = render(
            <MountWhenNear fallback={<p>wait</p>}><p>player</p></MountWhenNear>,
        )
        assert.equal(view.queryAllByText('wait').length, 1)
        assert.equal(view.queryAllByText('player').length, 0)
        act(() => notify([{ isIntersecting: true }]))
        assert.equal(view.queryAllByText('player').length, 1)
        assert.equal(view.queryAllByText('wait').length, 0)
    })

    it('mounts immediately without IntersectionObserver', () => {
        vi.stubGlobal('IntersectionObserver', undefined)
        const view = render(
            <MountWhenNear fallback={<p>wait</p>}><p>player</p></MountWhenNear>,
        )
        assert.equal(view.queryAllByText('player').length, 1)
    })
})