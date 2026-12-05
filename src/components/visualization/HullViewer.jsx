
import { useEffect, useState, useMemo } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'

const THEME_VARIABLES = {
    hull: '--color-geometry-hull',
    visible: '--color-geometry-visible',
    horizon: '--color-geometry-horizon',
    inserted: '--color-geometry-inserted',
    interior: '--color-geometry-interior',
    pending: '--color-geometry-pending',
    selected: '--color-geometry-selected',
    inactive: '--color-geometry-inactive',
    sceneBackground: '--color-scene-background',
}

const FALLBACK_COLORS = {
    hull: '#B83A32',
    visible: '#354E68',
    horizon: '#A65E43',
    inserted: '#788D68',
    interior: '#D7A83E',
    pending: '#A69A83',
    selected: '#982E29',
    inactive: '#B8AD99',
    sceneBackground: '#F0E6D2',
}

function readThemeColors() {
    const styles = getComputedStyle(document.documentElement)

    return Object.fromEntries(
        Object.entries(THEME_VARIABLES).map(([key, variable]) => {
            const value = styles.getPropertyValue(variable).trim()

            return [key, value || FALLBACK_COLORS[key]]
        }),
    )
}

function useThemeColors() {
    const [colors, setColors] = useState(readThemeColors)

    useEffect(() => {
        const updateColors = () => {
            setColors(readThemeColors())
        }

        const observer = new MutationObserver(updateColors)

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme'],
        })

        updateColors()

        return () => observer.disconnect()
    }, [])

    return colors
}

function HullFace({
    face,
    vertexMap,
    visible,
    colors,
    selected,
    onSelect,
}) {
    const geometry = useMemo(() => {
        const positions = face.vertexIds.flatMap((id) => {
            const vertex = vertexMap.get(id)

            return [
                vertex.position.x,
                vertex.position.y,
                vertex.position.z,
            ]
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
        <mesh
            geometry={geometry}
            onClick={(event) => {
                event.stopPropagation()
                onSelect?.({ type: 'face', id: face.id })
            }}
        >
            <meshStandardMaterial
                color={
                    selected
                        ? colors.selected
                        : visible
                            ? colors.visible
                            : colors.hull
                }
                side={THREE.DoubleSide}
                transparent
                opacity={selected ? 0.65 : visible ? 0.85 : 0.3}
                roughness={0.7}
            />
        </mesh>
    )
}

function HullVertex({ vertex, colors }) {
    const { x, y, z } = vertex.position

    return (
        <mesh position={[x, y, z]}>
            <sphereGeometry args={[0.025, 12, 12]} />
            <meshStandardMaterial color={colors.hull} />
        </mesh>
    )
}

function PendingPoint({ point, colors, selected, onSelect }) {
    const { x, y, z } = point.position

    return (
        <mesh
            position={[x, y, z]}
            onClick={(event) => {
                event.stopPropagation()
                onSelect?.({ type: 'point', id: point.id })
            }}
        >
            <sphereGeometry
                args={[selected ? 0.055 : 0.035, 16, 16]}
            />
            <meshStandardMaterial
                color={selected ? colors.selected : colors.pending}
                emissive={selected ? colors.selected : colors.pending}
                emissiveIntensity={selected ? 0.4 : 0.1}
            />
        </mesh>
    )
}

function HullEdge({ edge, vertexMap, horizon, colors }) {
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
            color={horizon ? colors.horizon : colors.inactive}
            lineWidth={horizon ? 3 : 1.5}
        />
    )
}

function InsertedPoint({ point, colors }) {
    if (!point) return null

    const { x, y, z } = point.position

    return (
        <mesh position={[x, y, z]}>
            <sphereGeometry args={[0.045, 16, 16]} />
            <meshStandardMaterial
                color={colors.inserted}
                emissive={colors.inserted}
                emissiveIntensity={0.35}
            />
        </mesh>
    )
}

function HullScene({ snapshot, colors, selectedElement, onSelect }) {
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
            <color attach="background" args={[colors.sceneBackground]} />

            <ambientLight intensity={1.2} />
            <directionalLight position={[5, 8, 5]} intensity={2} />

            {snapshot.faces.map((face) => (
                <HullFace
                    key={face.id}
                    face={face}
                    vertexMap={vertexMap}
                    visible={visibleFaceIds.has(face.id)}
                    colors={colors}
                    selected={
                        selectedElement?.type === 'face' &&
                        selectedElement.id === face.id
                    }
                    onSelect={onSelect}
                />
            ))}

            {/* Faces removed during the current insertion */}
            {(snapshot.visibleFaces ?? []).map((face) => (
                <HullFace
                    key={`visible-${face.id}`}
                    face={face}
                    vertexMap={vertexMap}
                    visible
                    colors={colors}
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
                    colors={colors}
                />
            ))}

            {snapshot.vertices.map((vertex) => (
                <HullVertex
                    key={vertex.id}
                    vertex={vertex}
                    colors={colors}
                />
            ))}

            {(snapshot.remainingPoints ?? []).map((point) => (
                <PendingPoint
                    key={point.id}
                    point={point}
                    colors={colors}
                    selected={
                        selectedElement?.type === 'point' &&
                        selectedElement.id === point.id
                    }
                    onSelect={onSelect}
                />
            ))}

            <InsertedPoint
                point={snapshot.insertedPoint}
                colors={colors}
            />

            <OrbitControls makeDefault />
        </>
    )
}

export default function HullViewer({
    snapshot,
    selectedElement = null,
    onSelect,
}) {
    const colors = useThemeColors()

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
                <HullScene
                    snapshot={snapshot}
                    colors={colors}
                    selectedElement={selectedElement}
                    onSelect={onSelect}
                />
            </Canvas>
        </div>
    )
}
