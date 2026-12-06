import { useMemo } from 'react'
import { HullFace } from './HullFace.jsx'
import { HullVertex } from './HullVertex.jsx'
import { PendingPoint } from './PendingPoint.jsx'
import { NonHullPoint } from './NonHullPoint.jsx'
import { HullEdge } from './HullEdge.jsx'
import { InsertedPoint } from './InsertedPoint.jsx'
import { CameraController } from './CameraController.jsx'

export function HullScene({
    snapshot,
    colors,
    selectedElement,
    onSelect,
    onCameraReady,
}) {
    const vertexMap = useMemo(
        () => new Map([
            ...(snapshot.historicalVertices ?? []),
            ...snapshot.vertices,
        ].map((vertex) => [vertex.id, vertex])),
        [snapshot.vertices, snapshot.historicalVertices],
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

    const initialSelectedPointIds = useMemo(
        () => new Set(
            snapshot.initializationPhase?.selectedPointIds ?? [],
        ),
        [snapshot.initializationPhase],
    )

    const cameraPoints = useMemo(
        () => [
            ...snapshot.vertices,
            ...(snapshot.remainingPoints ?? []),
        ],
        [snapshot.vertices, snapshot.remainingPoints],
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
                    selected={
                        selectedElement?.type === 'edge' &&
                        selectedElement.id === edge.id
                    }
                    onSelect={onSelect}
                />
            ))}


            {snapshot.vertices.map((vertex) => (
                <HullVertex
                    key={vertex.id}
                    vertex={vertex}
                    colors={colors}
                    selected={
                        selectedElement?.type === 'vertex' &&
                        selectedElement.id === vertex.id
                    }
                    onSelect={onSelect}
                />
            ))}

            {(snapshot.nonHullPoints ?? []).map((point) => {
                const initiallySelected = initialSelectedPointIds.has(point.id)

                if (initiallySelected) {
                    return (
                        <InsertedPoint
                            key={point.id}
                            point={point}
                            colors={colors}
                        />
                    )
                }

                return (
                    <NonHullPoint
                        key={point.id}
                        point={point}
                        colors={colors}
                        selected={
                            selectedElement?.type === 'point' &&
                            selectedElement.id === point.id
                        }
                        onSelect={onSelect}
                    />
                )
            })}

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

            {!(
                snapshot.insertedPoint &&
                (snapshot.remainingPoints ?? []).length === 0 &&
                (snapshot.nonHullPoints ?? []).some(
                    point => point.id === snapshot.insertedPoint.id
                )
            ) && (
                    <InsertedPoint
                        point={snapshot.insertedPoint}
                        colors={colors}
                    />
                )}

            <CameraController
                points={cameraPoints}
                onReady={onCameraReady}
            />
        </>
    )
}