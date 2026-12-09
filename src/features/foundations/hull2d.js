// Exact 2D geometry on integer coordinates (no floating-point tolerance).

export function cross2(o, a, b) {
    return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
}

// Andrew's monotone chain. Returns the strictly convex hull in
// counter-clockwise order starting at the lowest-x (then lowest-y) vertex.
// Duplicate coordinates are collapsed (the first point in input order wins);
// collinear boundary points are not vertices. With fewer than 3 distinct
// non-collinear points it returns 1 or 2 points.
export function convexHull2D(points) {
    const sorted = [...points].sort((p, q) => p.x - q.x || p.y - q.y)
    const unique = sorted.filter(
        (p, i) => i === 0 || p.x !== sorted[i - 1].x || p.y !== sorted[i - 1].y,
    )
    if (unique.length < 3) return unique

    const chain = (pts) => {
        const out = []
        for (const p of pts) {
            while (out.length >= 2 && cross2(out[out.length - 2], out[out.length - 1], p) <= 0) {
                out.pop()
            }
            out.push(p)
        }
        return out
    }

    const lower = chain(unique)
    const upper = chain([...unique].reverse())
    lower.pop()
    upper.pop()
    return [...lower, ...upper]
}

// Closed-polygon membership. `violated` lists edge indices i (edge
// hull[i] -> hull[i+1]) whose supporting line strictly separates q from the hull.
export function locateInHull(hull, q) {
    if (hull.length < 3) return { status: 'degenerate', violated: [] }
    const violated = []
    for (let i = 0; i < hull.length; i++) {
        if (cross2(hull[i], hull[(i + 1) % hull.length], q) < 0) violated.push(i)
    }
    return { status: violated.length ? 'outside' : 'inside', violated }
}

// Barycentric weights of q in the first fan triangle (hull[0], hull[i], hull[i+1])
// that contains it, as exact integers: lambda_k = numerators[k] / denominator.
// Fan triangulation is a visualization choice: weights are not unique in general.
export function fanWeights(hull, q) {
    if (hull.length < 3) return null
    const v0 = hull[0]
    for (let i = 1; i < hull.length - 1; i++) {
        const a = hull[i]
        const b = hull[i + 1]
        const w0 = cross2(q, a, b)
        const w1 = cross2(v0, q, b)
        const w2 = cross2(v0, a, q)
        if (w0 >= 0 && w1 >= 0 && w2 >= 0) {
            return { triangle: [0, i, i + 1], numerators: [w0, w1, w2], denominator: cross2(v0, a, b) }
        }
    }
    return null
}

function gcd(a, b) {
    return b === 0 ? a : gcd(b, a % b)
}

export function formatFraction(n, d) {
    if (n === 0) return '0'
    const g = gcd(Math.abs(n), Math.abs(d))
    const num = n / g
    const den = d / g
    return den === 1 ? String(num) : `${num}/${den}`
}