function Callout({ label = 'Why it matters', children }) {
    return (
        <aside className="callout" aria-label={label}>
            <span className="callout-label" aria-hidden="true">{label.toUpperCase()}</span>
            <div className="callout-body">{children}</div>
        </aside>
    )
}

export default Callout