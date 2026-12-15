// Exact integers on a common power-of-two scale. Every finite double is
// m * 2^-e exactly, and multiplying by 2 never rounds, so this is exact.
// Inputs must be finite (callers validate coordinates).
function scaled(values) {
    const parts = values.map((x) => {
        let e = 0
        let y = x
        while (Number.isInteger(y) === false) {
            y *= 2
            e++
        }
        return { m: BigInt(y), e }
    })
    const top = Math.max(...parts.map((p) => p.e))
    return parts.map((p) => p.m << BigInt(top - p.e))
}

const sub = (u, v) => u.map((x, k) => x - v[k])

function triple(a, b, c, p) {
    const S = scaled([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, p.x, p.y, p.z])
    const [A, B, C, Q] = [0, 3, 6, 9].map((i) => S.slice(i, i + 3))
    const u = sub(B, A)
    const v = sub(C, A)
    const w = sub(Q, A)
    return (
        (u[1] * v[2] - u[2] * v[1]) * w[0] +
        (u[2] * v[0] - u[0] * v[2]) * w[1] +
        (u[0] * v[1] - u[1] * v[0]) * w[2]
    )
}

// Sign of orient(a, b, c, p) computed exactly from the same doubles the
// floating-point predicate receives. Returns -1, 0 or 1.
export function exactOrientSign(a, b, c, p) {
    const d = triple(a, b, c, p)
    return d > 0n ? 1 : d < 0n ? -1 : 0
}

// True iff a, b, c are exactly collinear (also true if two coincide).
export function exactCollinear(a, b, c) {
    const S = scaled([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z])
    const [A, B, C] = [0, 3, 6].map((i) => S.slice(i, i + 3))
    const u = sub(B, A)
    const v = sub(C, A)
    return (
        u[1] * v[2] - u[2] * v[1] === 0n &&
        u[2] * v[0] - u[0] * v[2] === 0n &&
        u[0] * v[1] - u[1] * v[0] === 0n
    )
}