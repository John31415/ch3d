import { faceCycle } from './halfEdgeMesh.js'

// The same 2E half-edges, grouped two ways. Counting the groups of one kind and
// the groups of the other gives the same total: 3F = 2E.
export const groupsByFace = (mesh) =>
    [...mesh.faces.values()].map((f) => faceCycle(f).map((e) => e.id))

export function groupsByEdge(mesh) {
    const seen = new Set()
    const groups = []
    for (const e of mesh.halfEdges) {
        if (seen.has(e.id)) continue
        seen.add(e.id)
        seen.add(e.twin.id)
        groups.push([e.id, e.twin.id])
    }
    return groups
}