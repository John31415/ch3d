import { useState, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { buildPhaseSnapshot, clearHighlights } from './hullPhaseSnapshot.js'
import { useThemeColors } from './themeColors.js'
import { HullScene } from './HullScene.jsx'

export default function HullViewer({
    snapshot,
    previousSnapshot,
    phase,
    selectedElement = null,
    onSelect,
    final = false,
}) {
    const colors = useThemeColors()
    const [cameraActions, setCameraActions] = useState(null)

    const displaySnapshot = useMemo(() => {
        const built = buildPhaseSnapshot(snapshot, previousSnapshot, phase)
        return final ? clearHighlights(built) : built
    }, [snapshot, previousSnapshot, phase, final])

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
                    snapshot={displaySnapshot}
                    colors={colors}
                    selectedElement={selectedElement}
                    onSelect={onSelect}
                    onCameraReady={setCameraActions}
                />
            </Canvas>
            <div className="camera-controls">
                <button
                    type="button"
                    onClick={() => cameraActions?.reset()}
                    title="Reset camera"
                    aria-label="Reset camera"
                >
                    Reset
                </button>

                <button
                    type="button"
                    onClick={() => cameraActions?.front()}
                    title="Front view"
                    aria-label="Front view"
                >
                    Front
                </button>

                <button
                    type="button"
                    onClick={() => cameraActions?.top()}
                    title="Top view"
                    aria-label="Top view"
                >
                    Top
                </button>

                <button
                    type="button"
                    onClick={() => cameraActions?.side()}
                    title="Side view"
                    aria-label="Side view"
                >
                    Side
                </button>
            </div>
        </div>
    )
}
