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

    it('opens on the graph tab, with the playback as a level-3 heading', () => {
        webgl = true
        mount()
        const graphTab = screen.getByRole('tab', { name: 'Graph' })
        expect(graphTab.getAttribute('aria-selected')).toBe('true')
        expect(screen.queryAllByRole('heading', { level: 3, name: 'Algorithm playback' }).length).toBe(1)
    })

    it('switches between graph, inspector and P(e)', () => {
        webgl = true
        mount()
        fireEvent.click(screen.getByRole('tab', { name: 'Inspector' }))
        expect(screen.queryAllByRole('heading', { level: 3, name: 'Iteration inspector' }).length).toBe(1)
        expect(screen.queryAllByRole('heading', { name: 'Conflict graph' }).length).toBe(0)
        fireEvent.click(screen.getByRole('tab', { name: 'P(e)' }))
        expect(screen.queryAllByRole('heading', { level: 3, name: 'Conflict lists of a horizon edge' }).length).toBe(1)
    })

    it('toggles the floating windows', () => {
        webgl = true
        const { container } = mount()
        const layout = container.querySelector('.execution-player-layout')
        expect(layout.getAttribute('data-float')).toBe('true')
        fireEvent.click(screen.getByRole('button', { name: 'Floating windows' }))
        expect(layout.getAttribute('data-float')).toBe('false')
    })
})