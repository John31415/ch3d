import { useEffect, useRef, useState } from 'react'

// Renders `fallback` until the placeholder is near the viewport, then
// `children`. Used so the lazy chunk (three.js) is not fetched on page open.
// Without IntersectionObserver (jsdom, very old browsers) it mounts at once.
export default function MountWhenNear({ children, fallback = null, margin = '400px' }) {
    const ref = useRef(null)
    const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined')

    useEffect(() => {
        const node = ref.current
        if (near || !node) return undefined
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) setNear(true) },
            { rootMargin: margin },
        )
        observer.observe(node)
        return () => observer.disconnect()
    }, [near, margin])

    return <div ref={ref}>{near ? children : fallback}</div>
}