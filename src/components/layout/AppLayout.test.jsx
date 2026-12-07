import { afterEach, describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './AppLayout'
import { DEFAULT_TITLE, routes } from '../../routes'

function renderAt(path) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route element={<AppLayout />}>
                    <Route index element={<p>home stub</p>} />
                    <Route path="foundations" element={<p>foundations stub</p>} />
                    <Route path="algorithm" element={<p>algorithm stub</p>} />
                </Route>
            </Routes>
        </MemoryRouter>,
    )
}

function getMenuButton() {
    return screen.getByRole('button', { name: 'Navigation menu' })
}

describe('AppLayout', () => {
    afterEach(() => {
        cleanup()
        document.title = ''
    })

    it('renders one link per route', () => {
        renderAt('/')
        const nav = screen.getByRole('navigation', { name: 'Main navigation' })
        assert.equal(nav.querySelectorAll('a').length, routes.length)
    })

    it('marks only the current route as active', () => {
        renderAt('/foundations')
        const active = screen.getByRole('link', { name: 'Foundations' })
        const other = screen.getByRole('link', { name: 'Algorithm' })

        assert.equal(active.getAttribute('aria-current'), 'page')
        assert.ok(other.getAttribute('aria-current') === null)
    })

    it('sets the document title from the current route', () => {
        renderAt('/algorithm')
        assert.equal(document.title, 'Algorithm · CH3D')
    })

    it('uses the default title on the home route', () => {
        renderAt('/')
        assert.equal(document.title, DEFAULT_TITLE)
    })

    it('renders the routed page inside the main landmark', () => {
        renderAt('/foundations')
        assert.equal(screen.getByRole('main').textContent, 'foundations stub')
    })

    it('starts with the mobile menu closed and wired to the navigation', () => {
        renderAt('/')
        const button = getMenuButton()
        assert.equal(button.getAttribute('aria-expanded'), 'false')
        assert.equal(button.getAttribute('aria-controls'), 'main-navigation')
        assert.ok(document.getElementById('main-navigation') !== null)
    })

    it('toggles the menu with the button', () => {
        renderAt('/')
        const button = getMenuButton()

        fireEvent.click(button)
        assert.equal(button.getAttribute('aria-expanded'), 'true')

        fireEvent.click(button)
        assert.equal(button.getAttribute('aria-expanded'), 'false')
    })

    it('closes the menu on Escape and returns focus to the button', () => {
        renderAt('/')
        const button = getMenuButton()
        fireEvent.click(button)

        const link = screen.getByRole('link', { name: 'Algorithm' })
        link.focus()
        fireEvent.keyDown(link, { key: 'Escape' })

        assert.equal(button.getAttribute('aria-expanded'), 'false')
        assert.ok(document.activeElement === button)
    })

    it('closes the menu after navigating', () => {
        renderAt('/')
        const button = getMenuButton()
        fireEvent.click(button)
        assert.equal(button.getAttribute('aria-expanded'), 'true')

        fireEvent.click(screen.getByRole('link', { name: 'Algorithm' }))

        assert.equal(button.getAttribute('aria-expanded'), 'false')
        assert.equal(screen.getByRole('main').textContent, 'algorithm stub')
    })
})
