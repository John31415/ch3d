import { afterEach, describe, it, expect, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../../components/visualization/HullViewer.jsx', () => ({
    default: () => <div data-testid="hull-viewer" />,
}))

let webgl = true
vi.mock('../webgl.js', () => ({ hasWebGL: () => webgl }))

import ExecutionPlayer from './ExecutionPlayer.jsx'

afterEach(() => cleanup())

const mount = () =>
    render(<MemoryRouter><ExecutionPlayer n={30} seed={42} /></MemoryRouter>)

describe('ExecutionPlayer', () => {
    it('renders the 3D scene when WebGL is available', () => {
        webgl = true
        mount()
        expect(screen.queryAllByTestId('hull-viewer').length).toBe(1)
    })

    it('shows a notice instead of the scene without WebGL', () => {
        webgl = false
        mount()
        expect(screen.queryAllByTestId('hull-viewer').length).toBe(0)
        expect(screen.queryAllByRole('note').length).toBe(1)
    })

    it('links to the Laboratory with the same input', () => {
        webgl = true
        mount()
        const link = screen.getByRole('link', { name: 'Open in the Laboratory' })
        expect(link.getAttribute('href')).toBe('/laboratory?n=30&seed=42')
    })

    it('embeds the playback panel as a level-3 heading', () => {
        webgl = true
        mount()
        expect(screen.queryAllByRole('heading', { level: 3, name: 'Algorithm playback' }).length).toBe(1)
        expect(screen.queryAllByRole('heading', { level: 2 }).length).toBe(0)
    })

    it('switches between the graph and the inspector', () => {
        webgl = true
        mount()
        fireEvent.click(screen.getByRole('tab', { name: 'Inspector' }))
        expect(screen.queryAllByRole('heading', { level: 3, name: 'Iteration inspector' }).length).toBe(1)
        expect(screen.queryAllByRole('heading', { name: 'Conflict graph' }).length).toBe(0)
    })
})