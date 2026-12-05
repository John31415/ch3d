
import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

const THEMES = {
    depth: 'Profundidad',
    mineral: 'Mineral',
}

function getInitialTheme() {
    const savedTheme = localStorage.getItem('ch3d-theme')

    return savedTheme in THEMES ? savedTheme : 'depth'
}

function ThemeToggle() {
    const [theme, setTheme] = useState(getInitialTheme)

    useEffect(() => {
        document.documentElement.dataset.theme = theme
        localStorage.setItem('ch3d-theme', theme)
    }, [theme])

    const nextTheme = theme === 'depth' ? 'mineral' : 'depth'
    const ThemeIcon = theme === 'depth' ? Sun : Moon

    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme(nextTheme)}
            aria-label={`Cambiar al tema ${THEMES[nextTheme]}`}
            title={`Cambiar al tema ${THEMES[nextTheme]}`}
        >
            <ThemeIcon size={17} strokeWidth={1.8} />
            <span>{THEMES[theme]}</span>
        </button>
    )
}

export default ThemeToggle
