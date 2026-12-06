import { describe, it, expect } from 'vitest'
import { createTetrahedron } from './tetrahedron.js'
import { orient3d } from '../geometry/orientation.js'

const points = [
    { id: 0, position: { x: 0, y: 0, z: 0 } },
    { id: 1, position: { x: 1, y: 0, z: 0 } },
    { id: 2, position: { x: 0, y: 1, z: 0 } },
    { id: 3, position: { x: 0, y: 0, z: 1 } },
]

describe('createTetrahedron', () => {
    it('throws when fewer than four points are supplied', () => {
        expect(() => createTetrahedron(points.slice(0, 3))).toThrow(
            'A tetrahedron requires exactly 4 points',
        )
    })

    it('throws when more than four points are supplied', () => {
        expect(() =>
            createTetrahedron([...points, { id: 4, position: { x: 1, y: 1, z: 1 } }]),
        ).toThrow('A tetrahedron requires exactly 4 points')
    })

    it('throws when vertex identifiers are not unique', () => {
        const duplicatedIds = [
            ...points.slice(0, 3),
            { id: 2, position: { x: 0, y: 0, z: 1 } },
        ]

        expect(() => createTetrahedron(duplicatedIds)).toThrow(
            'Tetrahedron vertex IDs must be unique',
        )
    })

    it('throws when the four points are coplanar', () => {
        const coplanarPoints = [
            { id: 0, position: { x: 0, y: 0, z: 0 } },
            { id: 1, position: { x: 1, y: 0, z: 0 } },
            { id: 2, position: { x: 0, y: 1, z: 0 } },
            { id: 3, position: { x: 1, y: 1, z: 0 } },
        ]

        expect(() => createTetrahedron(coplanarPoints)).toThrow(
            'The four points must not be coplanar',
        )
    })

    it('creates exactly four vertices, four faces and twelve half-edges', () => {
        const tetrahedron = createTetrahedron(points)

        expect(tetrahedron.vertices).toHaveLength(4)
        expect(tetrahedron.faces).toHaveLength(4)
        expect(tetrahedron.halfEdges).toHaveLength(12)
    })

    it('preserves the input vertex identifiers and positions', () => {
        const tetrahedron = createTetrahedron(points)

        expect(tetrahedron.vertices.map((vertex) => vertex.id)).toEqual([
            0, 1, 2, 3,
        ])

        for (let i = 0; i < points.length; i++) {
            expect(tetrahedron.vertices[i].position).toBe(points[i].position)
        }
    })

    it('assigns a unique identifier to each face', () => {
        const tetrahedron = createTetrahedron(points)

        expect(tetrahedron.faces.map((face) => face.id)).toEqual([
            'f0', 'f1', 'f2', 'f3',
        ])
    })

    it('creates four triangular faces with valid half-edge cycles', () => {
        const tetrahedron = createTetrahedron(points)

        for (const face of tetrahedron.faces) {
            const first = face.edge
            const second = first.next
            const third = second.next

            expect(first).toBeDefined()
            expect(second).toBeDefined()
            expect(third).toBeDefined()

            expect(third.next).toBe(first)

            expect(first.prev).toBe(third)
            expect(second.prev).toBe(first)
            expect(third.prev).toBe(second)

            expect(first.face).toBe(face)
            expect(second.face).toBe(face)
            expect(third.face).toBe(face)
        }
    })

    it('orients every face so its opposite vertex lies in the negative half-space', () => {
        const tetrahedron = createTetrahedron(points)

        for (const face of tetrahedron.faces) {
            const first = face.edge
            const second = first.next
            const third = second.next

            const faceVertexIds = new Set([
                first.origin.id,
                second.origin.id,
                third.origin.id,
            ])

            const opposite = tetrahedron.vertices.find(
                (vertex) => !faceVertexIds.has(vertex.id),
            )

            expect(opposite).toBeDefined()

            expect(
                orient3d(
                    first.origin.position,
                    second.origin.position,
                    third.origin.position,
                    opposite.position,
                ),
            ).toBeLessThan(0)
        }
    })

    it('connects every half-edge to its reciprocal twin', () => {
        const tetrahedron = createTetrahedron(points)

        for (const edge of tetrahedron.halfEdges) {
            expect(edge.twin).not.toBeNull()
            expect(edge.twin.twin).toBe(edge)

            expect(edge.origin.id).toBe(edge.twin.next.origin.id)
            expect(edge.next.origin.id).toBe(edge.twin.origin.id)
        }
    })

    it('assigns a valid outgoing half-edge to every vertex', () => {
        const tetrahedron = createTetrahedron(points)

        for (const vertex of tetrahedron.vertices) {
            const edge = vertex.outgoingHalfEdge

            expect(edge).not.toBeNull()
            expect(edge.origin).toBe(vertex)
            expect(tetrahedron.halfEdges).toContain(edge)
        }
    })
})