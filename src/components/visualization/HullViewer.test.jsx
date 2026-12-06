import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest'
import {
    cleanup,
    fireEvent,
    render,
    screen,
} from '@testing-library/react'
import HullViewer from './HullViewer.jsx'
import { buildPhaseSnapshot } from './hullPhaseSnapshot.js'

afterEach(() => {
    cleanup()
})

beforeEach(() => {
    vi.clearAllMocks()
})

const mocks = vi.hoisted(() => ({
    hullSceneProps: null,
    cameraActions: {
        reset: vi.fn(),
        front: vi.fn(),
        top: vi.fn(),
        side: vi.fn(),
    },
}))

vi.mock('./HullScene.jsx', () => ({
    HullScene: (props) => {
        mocks.hullSceneProps = props

        return (
            <>
                <div data-testid="hull-scene" />
                <button
                    data-testid="provide-camera-actions"
                    onClick={() => props.onCameraReady(mocks.cameraActions)}
                >
                    Provide camera actions
                </button>
            </>
        )
    },
}))

vi.mock('./HullFace.jsx', () => ({ HullFace: () => null }))
vi.mock('./HullVertex.jsx', () => ({ HullVertex: () => null }))
vi.mock('./PendingPoint.jsx', () => ({ PendingPoint: () => null }))
vi.mock('./NonHullPoint.jsx', () => ({ NonHullPoint: () => null }))
vi.mock('./HullEdge.jsx', () => ({ HullEdge: () => null }))
vi.mock('./InsertedPoint.jsx', () => ({ InsertedPoint: () => null }))

vi.mock('./cameraFraming.js', async () => {
    const THREE = await import('three')
    return {
        calculateCameraFrame: () => ({
            center: new THREE.Vector3(0, 0, 0),
            distance: 5,
        }),
    }
})

vi.mock('@react-three/fiber', async () => {
    const THREE = await import('three')
    const camera = new THREE.PerspectiveCamera(50, 1, 0.01, 1000)
    camera.position.set(4, 4, 5)

    return {
        Canvas: ({ className, camera, children }) => (
            <div
                data-testid="canvas"
                className={className}
                data-camera={JSON.stringify(camera)}
            >
                {children}
            </div>
        ),
        useThree: () => ({ camera }),
        useFrame: vi.fn(),
    }
})

vi.mock('@react-three/drei', () => ({
    OrbitControls: () => null,
}))

vi.mock('./themeColors.js', () => ({
    useThemeColors: () => ({
        sceneBackground: '#ffffff',
        hull: '#000000',
        visible: '#ff0000',
        selected: '#ffff00',
        horizon: '#ffaa00',
        inactive: '#888888',
        pending: '#00ff00',
        interior: '#aaaaaa',
        inserted: '#0000ff',
    }),
}))

vi.mock('./hullPhaseSnapshot.js', () => ({
    buildPhaseSnapshot: vi.fn((snapshot) => snapshot),
}))

describe('HullViewer', () => {
    it('renders nothing when snapshot is null', () => {
        const { container } = render(
            <HullViewer snapshot={null} />,
        )

        expect(container.firstChild).toBeNull()
    })

    it('renders the viewer and camera controls', () => {
        const snapshot = {
            vertices: [],
            historicalVertices: [],
            faces: [],
            visibleFaceIds: [],
            visibleFaces: [],
            edges: [],
            horizon: [],
            nonHullPoints: [],
            remainingPoints: [],
            insertedPoint: null,
        }

        const { container } = render(
            <HullViewer snapshot={snapshot} />,
        )

        expect(container.querySelector('.hull-viewer')).not.toBeNull()
        expect(screen.getByTestId('canvas')).toBeTruthy()

        expect(screen.getByRole('button', { name: 'Reset camera' })).toBeTruthy()
        expect(screen.getByRole('button', { name: 'Front view' })).toBeTruthy()
        expect(screen.getByRole('button', { name: 'Top view' })).toBeTruthy()
        expect(screen.getByRole('button', { name: 'Side view' })).toBeTruthy()
    })

    it('configures the canvas camera', () => {
        const snapshot = {
            vertices: [],
            faces: [],
            visibleFaceIds: [],
            edges: [],
            horizon: [],
        }

        render(<HullViewer snapshot={snapshot} />)

        const camera = JSON.parse(
            screen.getByTestId('canvas').dataset.camera,
        )

        expect(camera).toEqual({
            position: [4, 4, 5],
            fov: 50,
            near: 0.01,
            far: 1000,
        })
    })

    it('renders camera controls without camera actions being ready', () => {
        const snapshot = {
            vertices: [],
            faces: [],
            visibleFaceIds: [],
            edges: [],
            horizon: [],
        }

        render(<HullViewer snapshot={snapshot} />)

        expect(() => {
            screen.getByRole('button', { name: 'Reset camera' }).click()
            screen.getByRole('button', { name: 'Front view' }).click()
            screen.getByRole('button', { name: 'Top view' }).click()
            screen.getByRole('button', { name: 'Side view' }).click()
        }).not.toThrow()
    })

    it('builds the display snapshot with the supplied algorithm state', () => {
        const snapshot = {
            vertices: [],
            faces: [],
            visibleFaceIds: [],
            edges: [],
            horizon: [],
        }

        const previousSnapshot = { vertices: [] }
        const phase = 'identify-horizon'

        render(
            <HullViewer
                snapshot={snapshot}
                previousSnapshot={previousSnapshot}
                phase={phase}
            />,
        )

        expect(buildPhaseSnapshot).toHaveBeenCalledWith(
            snapshot,
            previousSnapshot,
            phase,
        )
    })

    it('passes the display snapshot, theme colors and selection props to HullScene', () => {
        const snapshot = {
            vertices: [],
            faces: [],
            visibleFaceIds: [],
            edges: [],
            horizon: [],
        }
        const previousSnapshot = { vertices: ['previous'] }
        const phase = 'identify-horizon'
        const selectedElement = { type: 'face', id: 'f1' }
        const onSelect = vi.fn()

        render(
            <HullViewer
                snapshot={snapshot}
                previousSnapshot={previousSnapshot}
                phase={phase}
                selectedElement={selectedElement}
                onSelect={onSelect}
            />,
        )

        expect(mocks.hullSceneProps.snapshot).toBe(snapshot)
        expect(mocks.hullSceneProps.colors).toEqual({
            sceneBackground: '#ffffff',
            hull: '#000000',
            visible: '#ff0000',
            selected: '#ffff00',
            horizon: '#ffaa00',
            inactive: '#888888',
            pending: '#00ff00',
            interior: '#aaaaaa',
            inserted: '#0000ff',
        })
        expect(mocks.hullSceneProps.selectedElement).toBe(selectedElement)
        expect(mocks.hullSceneProps.onSelect).toBe(onSelect)
        expect(mocks.hullSceneProps.onCameraReady).toEqual(expect.any(Function))
    })

    it('passes the default null selection when selectedElement is omitted', () => {
        const snapshot = {
            vertices: [],
            faces: [],
            visibleFaceIds: [],
            edges: [],
            horizon: [],
        }

        render(<HullViewer snapshot={snapshot} />)

        expect(mocks.hullSceneProps.selectedElement).toBeNull()
    })

    it('executes camera actions provided by HullScene', () => {
        const snapshot = {
            vertices: [],
            faces: [],
            visibleFaceIds: [],
            edges: [],
            horizon: [],
        }

        render(<HullViewer snapshot={snapshot} />)

        fireEvent.click(screen.getByTestId('provide-camera-actions'))

        fireEvent.click(screen.getByRole('button', { name: 'Reset camera' }))
        fireEvent.click(screen.getByRole('button', { name: 'Front view' }))
        fireEvent.click(screen.getByRole('button', { name: 'Top view' }))
        fireEvent.click(screen.getByRole('button', { name: 'Side view' }))

        expect(mocks.cameraActions.reset).toHaveBeenCalledOnce()
        expect(mocks.cameraActions.front).toHaveBeenCalledOnce()
        expect(mocks.cameraActions.top).toHaveBeenCalledOnce()
        expect(mocks.cameraActions.side).toHaveBeenCalledOnce()
    })
})
