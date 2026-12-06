
import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import StepInspector from './StepInspector.jsx'

afterEach(() => {
    cleanup()
})

const previousSnapshot = {
    step: 0,
    vertices: [
        { id: 'a', position: { x: 0, y: 0, z: 0 } },
        { id: 'b', position: { x: 1, y: 0, z: 0 } },
        { id: 'c', position: { x: 0, y: 1, z: 0 } },
        { id: 'd', position: { x: 0, y: 0, z: 1 } },
    ],
    edges: [
        { id: 'a|b', vertexIds: ['a', 'b'] },
        { id: 'a|c', vertexIds: ['a', 'c'] },
        { id: 'a|d', vertexIds: ['a', 'd'] },
        { id: 'b|c', vertexIds: ['b', 'c'] },
        { id: 'b|d', vertexIds: ['b', 'd'] },
        { id: 'c|d', vertexIds: ['c', 'd'] },
    ],
    faces: [
        { id: 'f0', vertexIds: ['a', 'b', 'c'] },
        { id: 'f1', vertexIds: ['a', 'c', 'd'] },
        { id: 'f2', vertexIds: ['a', 'b', 'd'] },
        { id: 'f3', vertexIds: ['b', 'c', 'd'] },
    ],
    visibleFaces: [],
    visibleFaceIds: [],
    horizon: [],
    createdFaceIds: [],
    remainingPoints: [
        { id: 'p', position: { x: 0.2, y: 0.2, z: -1 } },
    ],
    nonHullPoints: [],
    historicalVertices: [],
    insertedPoint: null,
    inserted: null,
    conflictGraph: {
        points: [],
        faces: [],
        edgeCount: 0,
    },
}

const currentSnapshot = {
    step: 1,
    vertices: [
        ...previousSnapshot.vertices,
        { id: 'p', position: { x: 0.2, y: 0.2, z: -1 } },
    ],
    edges: [
        { id: 'a|b', vertexIds: ['a', 'b'] },
        { id: 'a|c', vertexIds: ['a', 'c'] },
        { id: 'a|d', vertexIds: ['a', 'd'] },
        { id: 'a|p', vertexIds: ['a', 'p'] },
        { id: 'b|c', vertexIds: ['b', 'c'] },
        { id: 'b|d', vertexIds: ['b', 'd'] },
        { id: 'b|p', vertexIds: ['b', 'p'] },
        { id: 'c|d', vertexIds: ['c', 'd'] },
        { id: 'c|p', vertexIds: ['c', 'p'] },
    ],
    faces: [
        { id: 'f1', vertexIds: ['a', 'c', 'd'] },
        { id: 'f2', vertexIds: ['a', 'b', 'd'] },
        { id: 'f3', vertexIds: ['b', 'c', 'd'] },
        { id: 'f4', vertexIds: ['a', 'b', 'p'] },
        { id: 'f5', vertexIds: ['b', 'c', 'p'] },
        { id: 'f6', vertexIds: ['c', 'a', 'p'] },
    ],
    visibleFaces: [
        { id: 'f0', vertexIds: ['a', 'b', 'c'] },
    ],
    visibleFaceIds: ['f0'],
    horizon: [
        { from: 'a', to: 'b' },
        { from: 'b', to: 'c' },
        { from: 'c', to: 'a' },
    ],
    createdFaceIds: ['f4', 'f5', 'f6'],
    remainingPoints: [],
    nonHullPoints: [],
    historicalVertices: [],
    insertedPoint: {
        id: 'p',
        position: { x: 0.2, y: 0.2, z: -1 },
    },
    inserted: true,
    conflictGraph: {
        points: [],
        faces: [],
        edgeCount: 0,
    },
}

const phases = {
    select: {
        id: 'select-point',
        label: 'Select point',
    },
    detect: {
        id: 'detect-visible-faces',
        label: 'Detect visible faces',
    },
    remove: {
        id: 'remove-visible-faces',
        label: 'Remove visible faces',
    },
    horizon: {
        id: 'identify-horizon',
        label: 'Identify horizon',
    },
    create: {
        id: 'create-new-faces',
        label: 'Create new faces',
    },
    update: {
        id: 'update-structures',
        label: 'Update structures',
    },
}

function renderInspector(
    phase,
    snapshot = currentSnapshot,
    selectedElement = null,
    previous = previousSnapshot,
) {
    return render(
        <StepInspector
            snapshot={snapshot}
            previousSnapshot={previous}
            phase={phase}
            totalSnapshots={4}
            selectedElement={selectedElement}
        />,
    )
}

function getMetrics(container) {
    return [...container.querySelectorAll('.geometry-metrics dd')]
        .map((element) => element.textContent)
}

describe('StepInspector', () => {

    it('renders the initial tetrahedron construction phase', () => {
        const tetrahedronSnapshot = {
            ...previousSnapshot,
            initializationPhase: {
                id: 'construct-tetrahedron',
                label: 'Construct initial tetrahedron',
                description:
                    'Create the four triangular faces and establish the closed half-edge structure.',
                selectedPointIds: [],
            },
        }

        const { container } = render(
            <StepInspector
                snapshot={tetrahedronSnapshot}
                previousSnapshot={null}
                phase={null}
                totalSnapshots={4}
                selectedElement={null}
            />,
        )

        assert.deepEqual(
            getMetrics(container),
            ['4', '6', '4', '0', '0', '0'],
        )

        assert.ok(
            screen.getByText('Construct initial tetrahedron'),
        )

        assert.ok(
            screen.getByText(
                'Create the four triangular faces and establish the closed half-edge structure.',
            ),
        )
    })


    it('shows the previous hull while identifying the inserted point', () => {
        const { container } = renderInspector(phases.select)

        assert.deepEqual(
            getMetrics(container),
            ['4', '6', '4', '0', '0', '0'],
        )

        assert.ok(screen.getByText('p'))
        assert.ok(screen.getByText('Select point'))
    })

    it('identifies visible faces without removing them', () => {
        const { container } = renderInspector(phases.detect)

        assert.deepEqual(
            getMetrics(container),
            ['4', '6', '4', '1', '0', '0'],
        )

        assert.ok(screen.getByText('Detect visible faces'))
    })

    it('removes visible faces while retaining the remaining geometry', () => {
        const { container } = renderInspector(phases.remove)

        assert.deepEqual(
            getMetrics(container),
            ['4', '6', '3', '0', '0', '0'],
        )

        assert.ok(screen.getByText('Remove visible faces'))
    })

    it('displays the horizon after removing visible faces', () => {
        const { container } = renderInspector(phases.horizon)

        assert.deepEqual(
            getMetrics(container),
            ['4', '6', '3', '0', '3', '0'],
        )

        assert.ok(screen.getByText('Identify horizon'))
        assert.ok(screen.getByText('a → b'))
        assert.ok(screen.getByText('b → c'))
        assert.ok(screen.getByText('c → a'))
    })

    it('adds the new faces and inserted vertex', () => {
        const { container } = renderInspector(phases.create)

        assert.deepEqual(
            getMetrics(container),
            ['5', '9', '6', '0', '3', '3'],
        )

        assert.ok(screen.getByText('Create new faces'))
    })

    it('displays the finalized hull after updating structures', () => {
        const { container } = renderInspector(phases.update)

        assert.deepEqual(
            getMetrics(container),
            ['5', '9', '6', '0', '3', '3'],
        )

        assert.ok(screen.getByText('Update structures'))
    })

    it('renders nothing without a snapshot', () => {
        const { container } = render(
            <StepInspector
                snapshot={null}
                previousSnapshot={previousSnapshot}
                phase={phases.select}
                totalSnapshots={4}
                selectedElement={null}
            />,
        )

        assert.ok(container.firstChild === null)
    })

    it('uses the previous hull while checking visibility', () => {
        const { container } = renderInspector({
            id: 'check-visibility',
            label: 'Check visibility',
        })

        assert.deepEqual(
            getMetrics(container),
            ['4', '6', '4', '0', '0', '0'],
        )

        assert.ok(screen.getByText('Check visibility'))
    })

    it('displays the finalized geometry when processing an interior point', () => {
        const { container } = renderInspector({
            id: 'process-interior-point',
            label: 'Process interior point',
        })

        assert.deepEqual(
            getMetrics(container),
            ['5', '9', '6', '0', '3', '3'],
        )

        assert.ok(screen.getByText('Process interior point'))
    })

    it('uses the default geometry for an unknown phase', () => {
        const { container } = renderInspector({
            id: 'unknown-phase',
            label: 'Unknown phase',
        })

        assert.deepEqual(
            getMetrics(container),
            ['5', '9', '6', '1', '3', '0'],
        )

        assert.ok(screen.getByText('Unknown phase'))
    })

    it('uses the current snapshot when no phase is provided', () => {
        const { container } = render(
            <StepInspector
                snapshot={currentSnapshot}
                previousSnapshot={previousSnapshot}
                phase={null}
                totalSnapshots={4}
                selectedElement={null}
            />,
        )

        assert.deepEqual(
            getMetrics(container),
            ['5', '9', '6', '1', '3', '3'],
        )
    })

    describe('selected point', () => {
        const selectedPoint = {
            type: 'point',
            id: 'p',
        }

        it('identifies a pending point', () => {
            const snapshot = {
                ...currentSnapshot,
                remainingPoints: [
                    ...currentSnapshot.remainingPoints,
                    previousSnapshot.remainingPoints[0],
                ],
                insertedPoint: null,
            }

            renderInspector(null, snapshot, selectedPoint)

            assert.ok(screen.getByText('Pending insertion'))
        })

        it('identifies the currently processed point', () => {
            renderInspector(
                phases.select,
                currentSnapshot,
                selectedPoint,
            )

            assert.ok(screen.getByText('Currently processed'))
        })

        it('identifies a hull vertex', () => {
            const snapshot = {
                ...currentSnapshot,
                insertedPoint: null,
            }

            renderInspector(null, snapshot, selectedPoint)

            assert.ok(screen.getByText('Hull vertex'))
        })

        it('identifies a processed point outside the hull', () => {
            const point = {
                id: 'q',
                position: { x: 0.5, y: 0.5, z: 0.5 },
            }

            const snapshot = {
                ...currentSnapshot,
                insertedPoint: null,
                nonHullPoints: [point],
            }

            renderInspector(
                null,
                snapshot,
                { type: 'point', id: 'q' },
            )

            assert.ok(
                screen.getByText('Processed point, not in hull'),
            )
        })

        it('does not render an unknown point', () => {
            renderInspector(
                null,
                currentSnapshot,
                { type: 'point', id: 'unknown' },
            )

            assert.equal(
                screen.queryByText('Selected point') === null,
                true,
            )
        })

        it('uses the previous conflict graph during intermediate phases', () => {
            const previous = {
                ...previousSnapshot,
                conflictGraph: {
                    points: [
                        { id: 'p', faceIds: ['f0', 'f1'] },
                    ],
                    faces: [],
                    edgeCount: 2,
                },
            }

            renderInspector(
                phases.select,
                currentSnapshot,
                selectedPoint,
                previous,
            )

            assert.ok(screen.getByText('Conflicting faces:'))
            assert.ok(screen.getByText('2'))
            assert.ok(screen.getByText('f0'))
            assert.ok(screen.getByText('f1'))
        })

        it('uses the current conflict graph during final phases', () => {
            const snapshot = {
                ...currentSnapshot,
                conflictGraph: {
                    points: [
                        { id: 'p', faceIds: ['f4'] },
                    ],
                    faces: [],
                    edgeCount: 1,
                },
            }

            renderInspector(
                phases.update,
                snapshot,
                selectedPoint,
            )

            assert.ok(screen.getByText('f4'))
        })

        it('renders no conflict list when the point has no conflicts', () => {
            const { container } = renderInspector(
                null,
                currentSnapshot,
                selectedPoint,
            )

            const selectedPointSection = container.querySelector(
                '.inspector-section',
            )

            assert.ok(selectedPointSection)
            assert.equal(
                selectedPointSection.querySelector('.horizon-list') === null,
                true,
            )
        })
    })
    describe('selected vertex', () => {
        it('renders a hull vertex with its incident edges and faces', () => {
            const { container } = renderInspector(
                phases.update,
                currentSnapshot,
                { type: 'vertex', id: 'a' },
            )

            assert.ok(screen.getByText('Selected vertex'))
            assert.ok(screen.getByText('Hull vertex'))

            assert.ok(
                container.textContent.includes('Incident edges: 4'),
            )
            assert.ok(
                container.textContent.includes('Incident faces: 4'),
            )

            for (const edge of ['a|b', 'a|c', 'a|d', 'a|p']) {
                assert.ok(screen.getByText(edge.replace('|', ' — ')))
            }

            for (const face of ['f1', 'f2', 'f4', 'f6']) {
                assert.ok(screen.getByText(face))
            }
        })

        it('renders a vertex without incident edges or faces in the displayed geometry', () => {
            const { container } = renderInspector(
                phases.remove,
                currentSnapshot,
                { type: 'vertex', id: 'p' },
            )

            assert.ok(screen.getByText('Selected vertex'))
            assert.ok(container.textContent.includes('p'))
            assert.ok(container.textContent.includes('Incident edges: 0'))
            assert.ok(container.textContent.includes('Incident faces: 0'))
            assert.ok(container.querySelector('.horizon-list') === null)
        })

        it('does not render an unknown vertex', () => {
            renderInspector(
                null,
                currentSnapshot,
                { type: 'vertex', id: 'unknown' },
            )

            assert.ok(screen.queryByText('Selected vertex') === null)
        })
    })

    describe('selected edge', () => {
        it('identifies an edge belonging to the current horizon', () => {
            const { container } = renderInspector(
                phases.horizon,
                currentSnapshot,
                { type: 'edge', id: 'a|b' },
            )

            assert.ok(screen.getByText('Selected edge'))
            assert.ok(screen.getByText('a|b'))
            assert.ok(container.textContent.includes('Current horizon: Yes'))
            assert.ok(
                container.textContent.includes(
                    'Displayed in current phase: Yes',
                ),
            )
            assert.ok(screen.getByText('a'))
            assert.ok(screen.getByText('b'))
        })

        it('identifies an edge outside the horizon', () => {
            const { container } = renderInspector(
                phases.horizon,
                currentSnapshot,
                { type: 'edge', id: 'a|d' },
            )

            assert.ok(screen.getByText('Selected edge'))
            assert.ok(container.textContent.includes('Current horizon: No'))
            assert.ok(
                container.textContent.includes(
                    'Displayed in current phase: Yes',
                ),
            )
        })

        it('identifies an edge that is not displayed in the current phase', () => {
            const { container } = renderInspector(
                phases.remove,
                currentSnapshot,
                { type: 'edge', id: 'a|p' },
            )

            assert.ok(screen.getByText('Selected edge'))
            assert.ok(container.textContent.includes('Current horizon: No'))
            assert.ok(
                container.textContent.includes(
                    'Displayed in current phase: No',
                ),
            )
            assert.ok(container.querySelector('code')?.textContent === 'a')
            assert.ok(
                [...container.querySelectorAll('code')].some(
                    (element) => element.textContent === 'p',
                ),
            )
            assert.ok(container.textContent.includes('Incident faces: 0'))
        })

        it('does not render an edge whose endpoint vertices are unavailable', () => {
            const previous = {
                ...previousSnapshot,
                edges: [
                    ...previousSnapshot.edges,
                    { id: 'a|unknown', vertexIds: ['a', 'unknown'] },
                ],
            }

            renderInspector(
                null,
                currentSnapshot,
                { type: 'edge', id: 'a|unknown' },
                previous,
            )

            assert.ok(screen.queryByText('Selected edge') === null)
        })

        it('does not render an unknown edge', () => {
            renderInspector(
                null,
                currentSnapshot,
                { type: 'edge', id: 'unknown' },
            )

            assert.ok(screen.queryByText('Selected edge') === null)
        })
    })

    describe('selected face', () => {
        it('identifies a visible face', () => {
            const { container } = renderInspector(
                phases.detect,
                currentSnapshot,
                { type: 'face', id: 'f0' },
            )

            assert.ok(screen.getByText('Selected face'))
            assert.ok(screen.getByText('f0'))
            assert.ok(
                screen.getByText('Visible from inserted point'),
            )
            assert.ok(
                container.textContent.includes(
                    'Visible in current phase: Yes',
                ),
            )
        })

        it('identifies a newly created face', () => {
            const { container } = renderInspector(
                phases.create,
                currentSnapshot,
                { type: 'face', id: 'f4' },
            )

            assert.ok(screen.getByText('Selected face'))
            assert.ok(screen.getByText('Newly created face'))
            assert.ok(
                container.textContent.includes(
                    'Visible in current phase: No',
                ),
            )

            for (const vertex of ['a', 'b', 'p']) {
                assert.ok(container.textContent.includes(vertex))
            }
        })

        it('identifies a face belonging to the current hull', () => {
            const { container } = renderInspector(
                phases.update,
                currentSnapshot,
                { type: 'face', id: 'f1' },
            )

            assert.ok(screen.getByText('Part of current hull'))
            assert.ok(
                container.textContent.includes(
                    'Visible in current phase: No',
                ),
            )
        })

        it('identifies a face outside the displayed hull', () => {
            const { container } = renderInspector(
                phases.remove,
                currentSnapshot,
                { type: 'face', id: 'f0' },
            )

            assert.ok(
                screen.getByText('Not part of the displayed hull'),
            )
            assert.ok(
                container.textContent.includes(
                    'Visible in current phase: No',
                ),
            )
        })

        it('renders the conflicting points of a face', () => {
            const snapshot = {
                ...currentSnapshot,
                conflictGraph: {
                    points: [],
                    faces: [
                        { id: 'f4', pointIds: ['q', 'r'] },
                    ],
                    edgeCount: 2,
                },
            }

            const { container } = renderInspector(
                phases.update,
                snapshot,
                { type: 'face', id: 'f4' },
            )

            assert.ok(
                container.textContent.includes('Conflicting points: 2'),
            )
            assert.ok(screen.getByText('q'))
            assert.ok(screen.getByText('r'))
        })

        it('renders no conflict list when the face has no conflicts', () => {
            const { container } = renderInspector(
                phases.update,
                currentSnapshot,
                { type: 'face', id: 'f1' },
            )

            assert.ok(
                container.textContent.includes('Conflicting points: 0'),
            )
            const selectedFaceSection = container.querySelector('.inspector-section')

            assert.ok(selectedFaceSection)
            assert.equal(
                selectedFaceSection.querySelectorAll('.horizon-list').length,
                1,
            )
        })

        it('does not render an unknown face', () => {
            renderInspector(
                null,
                currentSnapshot,
                { type: 'face', id: 'unknown' },
            )

            assert.ok(screen.queryByText('Selected face') === null)
        })
    })

    it('does not render an unsupported selected element type', () => {
        renderInspector(
            null,
            currentSnapshot,
            { type: 'unknown', id: 'a' },
        )

        assert.ok(screen.queryByText('Selected point') === null)
        assert.ok(screen.queryByText('Selected vertex') === null)
        assert.ok(screen.queryByText('Selected edge') === null)
        assert.ok(screen.queryByText('Selected face') === null)
    })


    it('handles a snapshot without optional collections or a previous snapshot', () => {
        const point = {
            id: 'p',
            position: { x: 0.2, y: 0.2, z: -1 },
        }

        const snapshot = {
            step: 1,
            vertices: previousSnapshot.vertices,
            edges: previousSnapshot.edges,
            faces: previousSnapshot.faces,
            nonHullPoints: [point],
            insertedPoint: null,
            inserted: false,
        }

        const { container } = renderInspector(
            null,
            snapshot,
            { type: 'point', id: 'p' },
            null,
        )

        assert.deepEqual(
            getMetrics(container),
            ['4', '6', '4', '0', '0', '0'],
        )

        assert.ok(screen.getByText('Processed point, not in hull'))
        assert.ok(
            [...container.querySelectorAll('p')].some(
                (p) => p.textContent.includes('Conflicting faces: 0'),
            ),
        )

        assert.ok(
            [...container.querySelectorAll('p')].some(
                (p) => p.textContent.includes('Outside current hull: No'),
            ),
        )
        assert.ok(screen.getByText('Horizon not currently displayed.'))
    })



    it('reports an empty horizon during the identify-horizon phase', () => {
        const snapshot = {
            ...currentSnapshot,
            horizon: [],
        }

        const { container } = renderInspector(
            phases.horizon,
            snapshot,
        )

        assert.ok(screen.getByText('No horizon edges found.'))
        assert.deepEqual(
            getMetrics(container),
            ['4', '6', '3', '0', '0', '0'],
        )
    })


})

