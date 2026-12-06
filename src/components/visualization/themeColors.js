import { useEffect, useState } from 'react'

const THEME_VARIABLES = {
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

export function readThemeColors() {
    const styles = getComputedStyle(document.documentElement)

    return Object.fromEntries(
        Object.entries(THEME_VARIABLES).map(([key, variable]) => {
            const value = styles.getPropertyValue(variable).trim()

            return [key, value || FALLBACK_COLORS[key]]
        }),
    )
}

export function useThemeColors() {
    const [colors, setColors] = useState(readThemeColors)

    useEffect(() => {
        const updateColors = () => {
            setColors(readThemeColors())
        }

        const observer = new MutationObserver(updateColors)

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme'],
        })

        updateColors()

        return () => observer.disconnect()
    }, [])

    return colors
}
