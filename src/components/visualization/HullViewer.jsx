
import { useMemo } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'

function HullFace({ face, vertexMap, visible }) {
    const geometry = useMemo(() => {
        const positions = face.vertexIds.flatMap((id) => {
            const vertex = vertexMap.get(id)
            return [vertex.position.x, vertex.position.y, vertex.position.z]
        })

        const result = new THREE.BufferGeometry()
        result.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(positions, 3),
        )
        result.computeVertexNormals()

        return result
    }, [face, vertexMap])

    return (
        <mesh geometry={geometry}>
            <meshStandardMaterial
                color={visible ? '#e87945' : '#8b9bb4'}
                side={THREE.DoubleSide}
                transparent
                opacity={visible ? 0.85 : 0.3}
                roughness={0.7}
            />
        </mesh>
    )
}

function HullVertex({ vertex }) {
    const { x, y, z } = vertex.position

    return (
        <mesh position={[x, y, z]}>
            <sphereGeometry args={[0.025, 12, 12]} />
            <meshStandardMaterial color="#f0f0f0" />
        </mesh>
    )
}

function HullEdge({ edge, vertexMap, horizon }) {
    const from = vertexMap.get(edge.vertexIds[0])
    const to = vertexMap.get(edge.vertexIds[1])

    if (!from || !to) return null

    const points = [
        [from.position.x, from.position.y, from.position.z],
        [to.position.x, to.position.y, to.position.z],
    ]

    return (
        <Line
            points={points}
            color={horizon ? '#f05252' : '#d1d5db'}
            lineWidth={horizon ? 3 : 1.5}
        />
    )
}

function InsertedPoint({ point }) {
    if (!point) return null

    const { x, y, z } = point.position

    return (
        <mesh position={[x, y, z]}>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshStandardMaterial
                color="#facc15"
                emissive="#facc15"
                emissiveIntensity={0.35}
            />
        </mesh>
    )
}


function HullScene({ snapshot }) {
    const vertexMap = useMemo(
        () => new Map(snapshot.vertices.map((vertex) => [vertex.id, vertex])),
        [snapshot.vertices],
    )

    const visibleFaceIds = useMemo(
        () => new Set(snapshot.visibleFaceIds),
        [snapshot.visibleFaceIds],
    )

    const horizonKeys = useMemo(
        () => new Set(
            snapshot.horizon.map(({ from, to }) =>
                [from, to].sort().join('|'),
            ),
        ),
        [snapshot.horizon],
    )

    return (
        <>
            <ambientLight intensity={1.2} />
            <directionalLight position={[5, 8, 5]} intensity={2} />

            {snapshot.faces.map((face) => (
                <HullFace
                    key={face.id}
                    face={face}
                    vertexMap={vertexMap}
                    visible={visibleFaceIds.has(face.id)}
                />
            ))}

            {/* Faces removed during the current insertion */}
            {(snapshot.visibleFaces ?? []).map((face) => (
                <HullFace
                    key={`visible-${face.id}`}
                    face={face}
                    vertexMap={vertexMap}
                    visible
                />
            ))}

            {snapshot.edges.map((edge) => (
                <HullEdge
                    key={edge.id}
                    edge={edge}
                    vertexMap={vertexMap}
                    horizon={horizonKeys.has(
                        [...edge.vertexIds].sort().join('|'),
                    )}
                />
            ))}

            {snapshot.vertices.map((vertex) => (
                <HullVertex key={vertex.id} vertex={vertex} />
            ))}

            <InsertedPoint point={snapshot.insertedPoint} />

            <OrbitControls makeDefault />
        </>
    )
}


export default function HullViewer({ snapshot }) {
    if (!snapshot) {
        return null
    }

    return (
        <div className="hull-viewer">
            <Canvas
                className="hull-viewer-canvas"
                camera={{
                    position: [4, 4, 5],
                    fov: 50,
                    near: 0.01,
                    far: 1000,
                }}
            >
                <HullScene snapshot={snapshot} />
            </Canvas>
        </div>
    )
}
