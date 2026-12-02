import { isVisibleFrom } from '../geometry/orientation.js'

export function findVisibleFaces(hull, point, stats = null) {
    const position = point.position ?? point

    return hull.faces.filter(face => {
        const edge = face.edge

        const visible = isVisibleFrom(
            edge.origin.position,
            edge.next.origin.position,
            edge.next.next.origin.position,
            position,
            stats
        )

        if (visible) {
            stats?.increment('visibleFaces')
        }

        return visible
    })
}