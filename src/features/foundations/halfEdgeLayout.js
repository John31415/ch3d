import { faceCycle, outgoing, destination } from './halfEdgeMesh.js'

const pt = (id, x, y) => ({ id, x, y })

// Arrow for a half-edge from `from` to `to`, moved `offset` towards `toward` (the
// centroid of the face it belongs to) and shortened by `shrink` at both ends, so
// that the two half-edges of an edge are drawn side by side, each inside its face.
export function inset(from, to, toward, offset, shrink) {
    const dx = to.x - from.x
    const dy = to.y - from.y
    const l = Math.hypot(dx, dy) || 1
    const ux = dx / l
    const uy = dy / l
    let nx = -uy
    let ny = ux
    const mx = (from.x + to.x) / 2
    const my = (from.y + to.y) / 2
    if (nx * (toward.x - mx) + ny * (toward.y - my) < 0) {
        nx = -nx
        ny = -ny
    }
    return {
        x1: from.x + nx * offset + ux * shrink,
        y1: from.y + ny * offset + uy * shrink,
        x2: to.x + nx * offset - ux * shrink,
        y2: to.y + ny * offset - uy * shrink,
    }
}

const centroid = (ps) => ({
    x: ps.reduce((s, p) => s + p.x, 0) / ps.length,
    y: ps.reduce((s, p) => s + p.y, 0) / ps.length,
})

// Face mode: the face as an upright triangle, counter-clockwise on screen, with its
// three neighbours reflected across its edges (apex = a + b - opposite vertex).
export function faceLayout(mesh, faceId, cx = 0, cy = 0, r = 70, offset = 7, shrink = 10) {
    const cyc = faceCycle(mesh.faces.get(faceId))
    const verts = cyc.map((e, i) => {
        const th = -Math.PI / 2 - (2 * Math.PI * i) / 3
        return pt(e.origin.id, cx + r * Math.cos(th), cy + r * Math.sin(th))
    })
    const center = { x: cx, y: cy }
    const edges = cyc.map((e, i) => ({
        edgeId: e.id,
        nextId: e.next.id,
        prevId: e.prev.id,
        twinId: e.twin.id,
        from: verts[i],
        to: verts[(i + 1) % 3],
        arrow: inset(verts[i], verts[(i + 1) % 3], center, offset, shrink),
    }))
    const neighbors = cyc.map((e, i) => {
        const a = verts[i]
        const b = verts[(i + 1) % 3]
        const opp = verts[(i + 2) % 3]
        const apex = pt(e.twin.next.next.origin.id, a.x + b.x - opp.x, a.y + b.y - opp.y)
        const points = [b, a, apex] // order of the twin's face: b -> a -> apex
        return {
            faceId: e.twin.face.id,
            twinId: e.twin.id,
            points,
            arrow: inset(b, a, centroid(points), offset, shrink),
        }
    })
    return { faceId, vertices: verts, edges, neighbors }
}

// Vertex mode: the outgoing half-edges of v in rotation order (clockwise on screen,
// as seen from outside), starting at the top. Wedge k is the face of e_k.twin, which
// is also the face of e_{k+1}.
export function fanLayout(mesh, vertexId, cx = 0, cy = 0, R = 100, offset = 6, shrink = 14) {
    const v = mesh.vertices.get(vertexId)
    const star = outgoing(v)
    const d = star.length
    const ang = (k) => -Math.PI / 2 + (2 * Math.PI * k) / d
    const at = (k, rad) => ({ x: cx + rad * Math.cos(ang(k)), y: cy + rad * Math.sin(ang(k)) })
    const center = pt(vertexId, cx, cy)
    const ends = star.map((e, k) => ({ ...at(k, R), id: destination(e).id }))
    const wedgeMid = (k) => {
        const m = ang(k + 0.5)
        return { x: cx + 0.5 * R * Math.cos(m), y: cy + 0.5 * R * Math.sin(m) }
    }
    const spokes = star.map((e, k) => ({
        edgeId: e.id,
        faceId: e.face.id,
        twinId: e.twin.id,
        nextId: e.next.id,
        rotatesToId: e.twin.next.id,
        to: ends[k],
        // e_k belongs to the wedge before it (k - 1)
        arrow: inset(center, ends[k], wedgeMid((k + d - 1) % d), offset, shrink),
    }))
    const wedges = star.map((e, k) => {
        const m = ang(k + 0.5)
        return {
            faceId: e.twin.face.id,
            points: [ends[k], center, ends[(k + 1) % d]], // face cycle a_k -> v -> a_{k+1}
            label: { x: cx + 0.62 * R * Math.cos(m), y: cy + 0.62 * R * Math.sin(m) },
        }
    })
    return { vertexId, degree: d, center, spokes, wedges }
}