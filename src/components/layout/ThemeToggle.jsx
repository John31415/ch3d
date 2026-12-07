import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

const STORAGE_KEY = 'ch3d-theme'

const THEMES = {
    depth: 'Depth',
    mineral: 'Mineral',
}

function getInitialTheme() {
    try {
        const savedTheme = localStorage.getItem(STORAGE_KEY)

        return savedTheme in THEMES ? savedTheme : 'depth'
    } catch {
        return 'depth'
    }
}

function ThemeToggle() {
    const [theme, setTheme] = useState(getInitialTheme)

    useEffect(() => {
        document.documentElement.dataset.theme = theme

        try {
            localStorage.setItem(STORAGE_KEY, theme)
        } catch {
            // Storage unavailable: the theme still applies for this session.
        }
    }, [theme])

    const nextTheme = theme === 'depth' ? 'mineral' : 'depth'
    const ThemeIcon = theme === 'depth' ? Sun : Moon

    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme(nextTheme)}
            aria-label={`Switch to the ${THEMES[nextTheme]} theme`}
            title={`Switch to the ${THEMES[nextTheme]} theme`}
        >
            <ThemeIcon size={17} strokeWidth={1.8} />
            <span>{THEMES[theme]}</span>
        </button>
    )
}

export default ThemeToggle
