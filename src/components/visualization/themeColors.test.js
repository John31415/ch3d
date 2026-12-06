
import assert from 'node:assert/strict'
import {
    afterEach,
    beforeEach,
    describe,
    it,
    vi,
} from 'vitest'
import {
    cleanup,
    renderHook,
    waitFor,
} from '@testing-library/react'

import {
    readThemeColors,
    useThemeColors,
} from './themeColors.js'

const FALLBACK_COLORS = {
    hull: '#B83A32',
    visible: '#354E68',
    horizon: '#A65E43',
    inserted: '#788D68',
    interior: '#D7A83E',
    pending: '#A69A83',
    selected: '#982E29',
    inactive: '#B8AD99',
    sceneBackground: '#F0E6D2',
}

const CSS_VARIABLES = {
    hull: '--color-geometry-hull',
    visible: '--color-geometry-visible',
    horizon: '--color-geometry-horizon',
    inserted: '--color-geometry-inserted',
    interior: '--color-geometry-interior',
    pending: '--color-geometry-pending',
    selected: '--color-geometry-selected',
    inactive: '--color-geometry-inactive',
    sceneBackground: '--color-scene-background',
}

function setThemeColors(colors) {
    for (const [key, variable] of Object.entries(CSS_VARIABLES)) {
        document.documentElement.style.setProperty(
            variable,
            colors[key] ?? '',
        )
    }
}

function clearThemeColors() {
    for (const variable of Object.values(CSS_VARIABLES)) {
        document.documentElement.style.removeProperty(variable)
    }
}

describe('readThemeColors', () => {
    beforeEach(() => {
        clearThemeColors()
    })

    it('returns fallback colors when no CSS variables are defined', () => {
        assert.deepEqual(readThemeColors(), FALLBACK_COLORS)
    })

    it('reads all defined CSS variables', () => {
        const expected = Object.fromEntries(
            Object.keys(CSS_VARIABLES).map((key) => [
                key,
                `#12345${Object.keys(CSS_VARIABLES).indexOf(key)}`,
            ]),
        )

        setThemeColors(expected)

        assert.deepEqual(readThemeColors(), expected)
    })

    it('uses fallback colors for missing variables', () => {
        document.documentElement.style.setProperty(
            CSS_VARIABLES.hull,
            '#123456',
        )

        const result = readThemeColors()

        assert.equal(result.hull, '#123456')

        for (const key of Object.keys(FALLBACK_COLORS)) {
            if (key !== 'hull') {
                assert.equal(result[key], FALLBACK_COLORS[key])
            }
        }
    })

    it('trims whitespace from CSS variable values', () => {
        document.documentElement.style.setProperty(
            CSS_VARIABLES.hull,
            '   #123456   ',
        )

        assert.equal(readThemeColors().hull, '#123456')
    })

    it('uses fallback when a CSS variable contains only whitespace', () => {
        document.documentElement.style.setProperty(
            CSS_VARIABLES.hull,
            '   ',
        )

        assert.equal(readThemeColors().hull, FALLBACK_COLORS.hull)
    })
})

describe('useThemeColors', () => {
    beforeEach(() => {
        clearThemeColors()
        document.documentElement.removeAttribute('data-theme')
    })

    afterEach(() => {
        cleanup()
        clearThemeColors()
        document.documentElement.removeAttribute('data-theme')
    })

    it('initializes with the current CSS colors', () => {
        setThemeColors({
            ...FALLBACK_COLORS,
            hull: '#123456',
            visible: '#654321',
        })

        const { result } = renderHook(() => useThemeColors())

        assert.equal(result.current.hull, '#123456')
        assert.equal(result.current.visible, '#654321')
        assert.equal(result.current.horizon, FALLBACK_COLORS.horizon)
    })

    it('updates colors when data-theme changes', async () => {
        setThemeColors({
            ...FALLBACK_COLORS,
            hull: '#111111',
        })

        const { result } = renderHook(() => useThemeColors())

        assert.equal(result.current.hull, '#111111')

        setThemeColors({
            ...FALLBACK_COLORS,
            hull: '#222222',
        })

        document.documentElement.setAttribute('data-theme', 'depth')

        await waitFor(() => {
            assert.equal(result.current.hull, '#222222')
        })
    })

    it('does not observe unrelated attributes', async () => {
        const updateSpy = vi.spyOn(
            window,
            'getComputedStyle',
        )

        const { result } = renderHook(() => useThemeColors())

        const initialColors = result.current
        updateSpy.mockClear()

        document.documentElement.setAttribute('class', 'unrelated')

        await new Promise((resolve) => setTimeout(resolve, 0))

        assert.equal(updateSpy.mock.calls.length, 0)
        assert.equal(result.current, initialColors)

        updateSpy.mockRestore()
    })

    it('disconnects the MutationObserver when unmounted', () => {
        const disconnectSpy = vi.spyOn(
            MutationObserver.prototype,
            'disconnect',
        )

        const { unmount } = renderHook(() => useThemeColors())

        unmount()

        assert.equal(disconnectSpy.mock.calls.length, 1)

        disconnectSpy.mockRestore()
    })
})
