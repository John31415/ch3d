
import { afterEach, describe, it, vi } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

import ConflictGraphViewer from './ConflictGraphViewer.jsx'

afterEach(() => {
    cleanup()
})

const createGraph = () => ({
    points: [
        { id: 'p1', faceIds: ['f1', 'f2'] },
        { id: 'p2', faceIds: ['f2'] },
    ],
    faces: [
        { id: 'f1', pointIds: ['p1'] },
        { id: 'f2', pointIds: ['p1', 'p2'] },
    ],
    edgeCount: 3,
})

describe('ConflictGraphViewer', () => {
    it('renders an empty state when graph data is unavailable', () => {
        render(<ConflictGraphViewer graph={null} />)

        assert.ok(
            screen.getByText(
                'The conflict graph is created once the initial tetrahedron exists.',
            ),
        )

        assert.equal(
            screen.queryByRole('heading', { name: 'Conflict graph' }),
            null,
        )

        assert.equal(screen.queryByRole('img'), null)
    })

    it('renders the graph heading and description', () => {
        render(<ConflictGraphViewer graph={createGraph()} />)

        assert.ok(
            screen.getByRole('heading', {
                name: 'Conflict graph',
                level: 2,
            }),
        )

        assert.ok(
            screen.getByText(
                'Visibility relationships between remaining points and active hull faces.',
            ),
        )

        assert.ok(screen.getByText('ALGORITHM STATE'))
    })

    it('renders the graph legend and column labels', () => {
        render(<ConflictGraphViewer graph={createGraph()} />)

        assert.ok(screen.getByText('Visibility conflict'))
        assert.ok(screen.getByText('REMAINING POINTS'))
        assert.ok(screen.getByText('ACTIVE FACES'))
    })

    it('renders the correct graph metrics', () => {
        render(<ConflictGraphViewer graph={createGraph()} />)

        assert.equal(
            screen.getByText('Points', {
                selector: '.conflict-graph-metric-label',
            }).nextElementSibling.textContent,
            '2',
        )

        assert.equal(
            screen.getByText('Faces', {
                selector: '.conflict-graph-metric-label',
            }).nextElementSibling.textContent,
            '2',
        )

        assert.equal(
            screen.getByText('Conflicts', {
                selector: '.conflict-graph-metric-label',
            }).nextElementSibling.textContent,
            '3',
        )

        assert.equal(
            screen.getByText('Max degree', {
                selector: '.conflict-graph-metric-label',
            }).nextElementSibling.textContent,
            '2',
        )
    })

    it('renders an accessible SVG with the graph dimensions', () => {
        render(<ConflictGraphViewer graph={createGraph()} />)

        const svg = screen.getByRole('img', {
            name: 'Bipartite conflict graph with 2 points, 2 faces and 3 conflicts',
        })

        assert.ok(svg)
        assert.equal(svg.getAttribute('viewBox'), '0 0 760 240')

        assert.equal(
            svg.querySelector('title')?.textContent,
            'Conflict graph',
        )
        assert.ok(
            screen.getByText(
                'Each edge connects a point to a hull face that it can see.',
            ),
        )
    })

    it('renders all point and face nodes', () => {
        render(<ConflictGraphViewer graph={createGraph()} />)

        assert.ok(screen.getByRole('button', { name: 'Select point p1' }))
        assert.ok(screen.getByRole('button', { name: 'Select point p2' }))
        assert.ok(screen.getByRole('button', { name: 'Select face f1' }))
        assert.ok(screen.getByRole('button', { name: 'Select face f2' }))
    })

    it('renders one SVG edge for each conflict', () => {
        const { container } = render(
            <ConflictGraphViewer graph={createGraph()} />,
        )

        const edges = container.querySelectorAll(
            '.conflict-graph-edges line',
        )

        assert.equal(edges.length, 3)
    })

    it('selects a point when its node is clicked', () => {
        const onSelect = vi.fn()

        render(
            <ConflictGraphViewer
                graph={createGraph()}
                onSelect={onSelect}
            />,
        )

        fireEvent.click(
            screen.getByRole('button', { name: 'Select point p1' }),
        )

        assert.deepEqual(onSelect.mock.calls, [
            [{ type: 'point', id: 'p1' }],
        ])
    })

    it('selects a face when its node is clicked', () => {
        const onSelect = vi.fn()

        render(
            <ConflictGraphViewer
                graph={createGraph()}
                onSelect={onSelect}
            />,
        )

        fireEvent.click(
            screen.getByRole('button', { name: 'Select face f2' }),
        )

        assert.deepEqual(onSelect.mock.calls, [
            [{ type: 'face', id: 'f2' }],
        ])
    })

    it('selects a point using the Enter key', () => {
        const onSelect = vi.fn()

        render(
            <ConflictGraphViewer
                graph={createGraph()}
                onSelect={onSelect}
            />,
        )

        fireEvent.keyDown(
            screen.getByRole('button', { name: 'Select point p1' }),
            { key: 'Enter' },
        )

        assert.deepEqual(onSelect.mock.calls, [
            [{ type: 'point', id: 'p1' }],
        ])
    })

    it('selects a face using the Space key', () => {
        const onSelect = vi.fn()

        render(
            <ConflictGraphViewer
                graph={createGraph()}
                onSelect={onSelect}
            />,
        )

        fireEvent.keyDown(
            screen.getByRole('button', { name: 'Select face f1' }),
            { key: ' ' },
        )

        assert.deepEqual(onSelect.mock.calls, [
            [{ type: 'face', id: 'f1' }],
        ])
    })

    it('does not select a node for unrelated keyboard keys', () => {
        const onSelect = vi.fn()

        render(
            <ConflictGraphViewer
                graph={createGraph()}
                onSelect={onSelect}
            />,
        )

        fireEvent.keyDown(
            screen.getByRole('button', { name: 'Select point p1' }),
            { key: 'Tab' },
        )

        assert.equal(onSelect.mock.calls.length, 0)
    })

    it('marks the selected point and its conflict edges', () => {
        const { container } = render(
            <ConflictGraphViewer
                graph={createGraph()}
                selectedElement={{ type: 'point', id: 'p1' }}
            />,
        )

        const point = screen.getByRole('button', {
            name: 'Select point p1',
        })

        const edges = container.querySelectorAll(
            '.conflict-graph-edges line',
        )

        assert.equal(point.getAttribute('aria-pressed'), 'true')
        assert.ok(point.classList.contains('is-selected'))

        assert.equal(
            [...edges].filter((edge) =>
                edge.classList.contains('is-selected'),
            ).length,
            2,
        )
    })

    it('marks the selected face and its conflict edges', () => {
        const { container } = render(
            <ConflictGraphViewer
                graph={createGraph()}
                selectedElement={{ type: 'face', id: 'f2' }}
            />,
        )

        const face = screen.getByRole('button', {
            name: 'Select face f2',
        })

        const edges = container.querySelectorAll(
            '.conflict-graph-edges line',
        )

        assert.equal(face.getAttribute('aria-pressed'), 'true')
        assert.ok(face.classList.contains('is-selected'))

        assert.equal(
            [...edges].filter((edge) =>
                edge.classList.contains('is-selected'),
            ).length,
            2,
        )
    })

    it('renders the empty graph message when there are no nodes', () => {
        render(
            <ConflictGraphViewer
                graph={{
                    points: [],
                    faces: [],
                    edgeCount: 0,
                }}
            />,
        )

        assert.ok(
            screen.getByText('No remaining points or active faces.'),
        )

        assert.equal(screen.queryByRole('img'), null)
        assert.equal(screen.queryByRole('button'), null)
    })

    it('renders a graph containing only points', () => {
        render(
            <ConflictGraphViewer
                graph={{
                    points: [
                        { id: 'p1', faceIds: [] },
                        { id: 'p2', faceIds: [] },
                    ],
                    faces: [],
                    edgeCount: 0,
                }}
            />,
        )

        assert.ok(screen.getByRole('button', { name: 'Select point p1' }))
        assert.ok(screen.getByRole('button', { name: 'Select point p2' }))
        assert.equal(screen.queryByRole('button', { name: /Select face/ }), null)
        assert.ok(screen.getByRole('img'))
    })

    it('renders a graph containing only faces', () => {
        render(
            <ConflictGraphViewer
                graph={{
                    points: [],
                    faces: [
                        { id: 'f1', pointIds: [] },
                        { id: 'f2', pointIds: [] },
                    ],
                    edgeCount: 0,
                }}
            />,
        )

        assert.ok(screen.getByRole('button', { name: 'Select face f1' }))
        assert.ok(screen.getByRole('button', { name: 'Select face f2' }))
        assert.equal(screen.queryByRole('button', { name: /Select point/ }), null)
        assert.ok(screen.getByRole('img'))
    })

    it('does not throw when onSelect is not provided', () => {
        render(<ConflictGraphViewer graph={createGraph()} />)

        assert.doesNotThrow(() => {
            fireEvent.click(
                screen.getByRole('button', { name: 'Select point p1' }),
            )

            fireEvent.keyDown(
                screen.getByRole('button', { name: 'Select face f1' }),
                { key: 'Enter' },
            )
        })
    })
})
