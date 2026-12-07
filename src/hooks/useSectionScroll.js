import { useEffect } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'

// Deep links to a section use `?s=<id>` instead of `#<id>`, because with
// HashRouter the fragment is already taken by the route.
export function sectionPath(path, id) {
    return `${path}?s=${encodeURIComponent(id)}`
}

// Call it inside a page component: its sections are in the DOM by the time
// the effect runs, even when the page itself was loaded lazily.
function useSectionScroll() {
    const [params] = useSearchParams()
    const { key } = useLocation()
    const id = params.get('s')

    useEffect(() => {
        if (!id) return

        const element = document.getElementById(id)
        if (!element) return

        const reduceMotion =
            window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false

        element.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'start',
        })

        if (!element.hasAttribute('tabindex')) {
            element.setAttribute('tabindex', '-1')
        }
        element.focus({ preventScroll: true })
    }, [id, key])
}

export default useSectionScroll
