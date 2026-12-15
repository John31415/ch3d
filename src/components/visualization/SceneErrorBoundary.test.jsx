import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import SceneErrorBoundary from './SceneErrorBoundary.jsx'

afterEach(cleanup)

function Boom() {
    throw new Error('Error creating WebGL context')
}

describe('SceneErrorBoundary', () => {
    it('renders the fallback when the scene throws', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => { })
        render(
            <SceneErrorBoundary fallback={<p>scene unavailable</p>}>
                <Boom />
            </SceneErrorBoundary>,
        )
        spy.mockRestore()
        expect(screen.queryByText('scene unavailable') === null).toBe(false)
    })

    it('renders its children when nothing fails', () => {
        render(
            <SceneErrorBoundary fallback={<p>scene unavailable</p>}>
                <p>scene</p>
            </SceneErrorBoundary>,
        )
        expect(screen.queryByText('scene') === null).toBe(false)
        expect(screen.queryByText('scene unavailable') === null).toBe(true)
    })
})