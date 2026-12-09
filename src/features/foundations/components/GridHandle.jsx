import { useRef } from 'react'
import { X, Y, KEY_STEPS } from '../figureGrid.js'

function GridHandle({ id, x, y, ariaLabel, toGrid, onMove, children }) {
    const dragging = useRef(false)

    const stop = (e) => {
        dragging.current = false
        e.currentTarget.releasePointerCapture?.(e.pointerId)
    }

    return (
        <g
            className="fig-point"
            tabIndex={0}
            role="button"
            aria-label={ariaLabel}
            onPointerDown={(e) => {
                dragging.current = true
                e.currentTarget.setPointerCapture?.(e.pointerId)
                e.currentTarget.focus()
            }}
            onPointerMove={(e) => {
                if (!dragging.current) return
                const g = toGrid(e)
                onMove(id, g.x, g.y)
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onKeyDown={(e) => {
                const step = KEY_STEPS[e.key]
                if (!step) return
                e.preventDefault()
                onMove(id, x + step[0], y + step[1])
            }}
        >
            <circle className="fig-point-ring" cx={X(x)} cy={Y(y)} r={17} />
            <circle className="fig-point-hit" cx={X(x)} cy={Y(y)} r={17} />
            {children}
        </g>
    )
}

export default GridHandle