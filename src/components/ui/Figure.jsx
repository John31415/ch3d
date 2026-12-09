import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import StatusBadge from './StatusBadge.jsx'

// Chrome strings of the enlarge control (UI-level, not figure-specific).
const chrome = {
    enlarge: 'Enlarge figure',
    close: 'Close enlarged figure',
    dialog: (label) => `${label || 'Figure'} (enlarged)`,
}

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

// F3: framed visual + control strip + numeric readouts + caption.
// `readouts`: [{ label, value }] shown in mono with tabular figures and
// announced politely when they change.
// `enlargeable`: adds an Enlarge button. The same figure is rendered in a portal
// on document.body (a sticky ancestor would trap a fixed element in its own
// stacking context); state lives in the parent, so nothing is lost.
function Figure({ label, caption, status, controls, readouts = [], enlargeable = false, children }) {
    const [open, setOpen] = useState(false)
    const [heldHeight, setHeldHeight] = useState(0)
    const root = useRef(null)
    const toggle = useRef(null)
    const wasOpen = useRef(false)

    // Move focus to the button that is now on screen (Close when opening, Enlarge when closing).
    useEffect(() => {
        if (wasOpen.current !== open) toggle.current?.focus()
        wasOpen.current = open
    }, [open])

    useEffect(() => {
        if (!open) return undefined
        const previous = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = previous
        }
    }, [open])

    const show = () => {
        setHeldHeight(root.current?.offsetHeight ?? 0)
        setOpen(true)
    }

    const onKeyDown = (e) => {
        if (!open) return
        if (e.key === 'Escape') {
            e.stopPropagation()
            setOpen(false)
            return
        }
        if (e.key !== 'Tab' || !root.current) return
        const items = [...root.current.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled)
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault()
            last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault()
            first.focus()
        }
    }

    const figure = (
        <figure
            ref={root}
            className={`figure${open ? ' is-enlarged' : ''}`}
            role={open ? 'dialog' : undefined}
            aria-modal={open ? 'true' : undefined}
            aria-label={open ? chrome.dialog(label) : undefined}
            onKeyDown={onKeyDown}
        >
            {enlargeable ? (
                <div className="figure-toolbar">
                    <button
                        ref={toggle}
                        type="button"
                        className="figure-button"
                        onClick={open ? () => setOpen(false) : show}
                    >
                        {open ? chrome.close : chrome.enlarge}
                    </button>
                </div>
            ) : null}

            <div className="figure-stage">{children}</div>

            {controls ? <div className="figure-controls">{controls}</div> : null}

            {readouts.length > 0 ? (
                <dl className="figure-readouts" role="status">
                    {readouts.map((r) => (
                        <div key={r.label} className="figure-readout">
                            <dt>{r.label}</dt>
                            <dd>{r.value}</dd>
                        </div>
                    ))}
                </dl>
            ) : null}

            <figcaption className="figure-caption">
                {label ? <span className="figure-label">{label}</span> : null}
                <span className="figure-text">{caption}</span>
                {status ? <StatusBadge status={status} /> : null}
            </figcaption>
        </figure>
    )

    if (!open) return figure
    return (
        <>
            <div className="figure-placeholder" style={{ height: heldHeight }} />
            {createPortal(
                <>
                    <div className="figure-backdrop" onClick={() => setOpen(false)} />
                    {figure}
                </>,
                document.body,
            )}
        </>
    )
}

export default Figure