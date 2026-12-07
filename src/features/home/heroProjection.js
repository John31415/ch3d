// Orthographic projection of a convex hull snapshot for the Home hero.
// Pure module: no React, no DOM. Only uses snapshot.vertices
// ({ id, position }) and snapshot.faces ({ id, vertexIds }).
//
// For a convex polyhedron the front-facing faces never overlap, so no
// depth sorting is needed: draw front faces, dash edges that only touch
// back faces.

const LIGHT = normalize([-0.4, 0.6, 0.7])

function normalize(v) {
    const length = Math.hypot(v[0], v[1], v[2]) || 1
    return [v[0] / length, v[1] / length, v[2] / length]
}

function sub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

function cross(a, b) {
    return [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function mean(points) {
    const sum = points.reduce(
        (acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]],
        [0, 0, 0],
    )
    return [sum[0] / points.length, sum[1] / points.length, sum[2] / points.length]
}

// Camera looks down -z (camera at +z), y up. Yaw about y, then pitch about x.
export function rotatePoint({ x, y, z }, yaw, pitch) {
    const x1 = x * Math.cos(yaw) + z * Math.sin(yaw)
    const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw)
    const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch)
    const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch)
    return [x1, y2, z2]
}

export function projectHull(snapshot, { yaw = 0.6, pitch = 0.35 } = {}) {
    const rotated = new Map(
        snapshot.vertices.map((vertex) => [
            vertex.id,
            rotatePoint(vertex.position, yaw, pitch),
        ]),
    )
    const center = mean([...rotated.values()])

    const faces = []
    const edgeFaces = new Map() // edge key -> [front?, front?, ...]

    for (const face of snapshot.faces) {
        const points = face.vertexIds.map((id) => rotated.get(id))
        if (points.some((p) => !p)) continue

        let normal = cross(sub(points[1], points[0]), sub(points[2], points[0]))
        // Orient outward: away from the hull centroid.
        if (dot(normal, sub(mean(points), center)) < 0) {
            normal = [-normal[0], -normal[1], -normal[2]]
        }
        normal = normalize(normal)

        const front = normal[2] > 0
        const shade = 0.35 + 0.65 * Math.max(0, dot(normal, LIGHT))

        if (front) {
            faces.push({
                id: face.id,
                points: points.map(([x, y]) => [x, -y]),
                shade,
            })
        }

        const ids = face.vertexIds
        for (let i = 0; i < ids.length; i += 1) {
            const a = ids[i]
            const b = ids[(i + 1) % ids.length]
            const key = a < b ? `${a}|${b}` : `${b}|${a}`
            if (!edgeFaces.has(key)) edgeFaces.set(key, { a, b, fronts: [] })
            edgeFaces.get(key).fronts.push(front)
        }
    }

    const edges = [...edgeFaces.entries()].map(([key, { a, b, fronts }]) => {
        const pa = rotated.get(a)
        const pb = rotated.get(b)
        return {
            key,
            a: [pa[0], -pa[1]],
            b: [pb[0], -pb[1]],
            hidden: !fronts.some(Boolean),
        }
    })

    const vertices = snapshot.vertices.map((vertex) => {
        const p = rotated.get(vertex.id)
        return { id: vertex.id, x: p[0], y: -p[1], depth: p[2] }
    })

    return { faces, edges, vertices }
}

export const HERO_VIEW = { yaw: 0.6, pitch: 0.35 }
