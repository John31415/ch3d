
import { isVisibleFrom } from '../geometry/orientation.js'

export class ConflictGraph {
    constructor() {
        this.pointToFaces = new Map()
        this.faceToPoints = new Map()
    }

    addPoint(point) {
        if (!this.pointToFaces.has(point)) {
            this.pointToFaces.set(point, new Set())
        }
    }

    addFace(face) {
        if (!this.faceToPoints.has(face)) {
            this.faceToPoints.set(face, new Set())
        }
    }

    addConflict(point, face, stats = null) {
        this.addPoint(point)
        this.addFace(face)

        const conflicts = this.pointToFaces.get(point)

        if (conflicts.has(face)) return

        conflicts.add(face)
        this.faceToPoints.get(face).add(point)

        stats?.increment('conflictsAdded')
    }

    removeConflict(point, face) {
        this.pointToFaces.get(point)?.delete(face)
        this.faceToPoints.get(face)?.delete(point)
    }

    removePoint(point, stats = null) {
        const faces = this.pointToFaces.get(point)

        if (!faces) return

        for (const face of faces) {
            if (this.faceToPoints.get(face)?.delete(point)) {
                stats?.increment('conflictsRemoved')
            }
        }

        this.pointToFaces.delete(point)
    }

    removeFace(face, stats = null) {
        const points = this.faceToPoints.get(face)

        if (!points) return

        for (const point of points) {
            if (this.pointToFaces.get(point)?.delete(face)) {
                stats?.increment('conflictsRemoved')
            }
        }

        this.faceToPoints.delete(face)
    }

    getVisibleFaces(point) {
        return [...(this.pointToFaces.get(point) ?? [])]
    }

    getConflictingPoints(face) {
        return [...(this.faceToPoints.get(face) ?? [])]
    }

    hasPoint(point) {
        return this.pointToFaces.has(point)
    }

    hasFace(face) {
        return this.faceToPoints.has(face)
    }

    get edgeCount() {
        let count = 0

        for (const faces of this.pointToFaces.values()) {
            count += faces.size
        }

        return count
    }
}

export function initializeConflictGraph(
    hull,
    remainingPoints,
    stats = null
) {
    const graph = new ConflictGraph()

    for (const face of hull.faces) {
        graph.addFace(face)
    }

    for (const point of remainingPoints) {
        graph.addPoint(point)

        for (const face of hull.faces) {
            const edge = face.edge

            stats?.increment('conflictChecks')

            if (isVisibleFrom(
                edge.origin.position,
                edge.next.origin.position,
                edge.next.next.origin.position,
                point.position,
                stats,
            )) {
                graph.addConflict(point, face, stats)
            }
        }
    }

    return graph
}