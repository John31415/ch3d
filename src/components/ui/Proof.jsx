function Proof({ title = 'Proof', children }) {
    return (
        <details className="proof">
            <summary>{title}</summary>
            <div className="proof-body">{children}</div>
        </details>
    )
}

export default Proof