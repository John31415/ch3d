import { useMemo } from 'react'
import * as THREE from 'three'
import { buildHullFaceGeometry } from './hullFaceGeometry.js'

export function HullFace({
    face,
    vertexMap,
    visible,
    colors,
    selected,
    onSelect,
}) {
    const geometry = useMemo(
        () => buildHullFaceGeometry(face, vertexMap),
        [face, vertexMap],
    )

    if (!geometry) return null

    return (
        <mesh
            geometry={geometry}
            onClick={(event) => {
                event.stopPropagation()
                onSelect?.({ type: 'face', id: face.id })
            }}
        >
            <meshStandardMaterial
                color={selected ? colors.selected : visible ? colors.visible : colors.hull}
                side={THREE.DoubleSide}
                transparent
                opacity={selected ? 0.65 : visible ? 0.45 : 0.22}
                roughness={0.7}
                polygonOffset
                polygonOffsetFactor={1}
                polygonOffsetUnits={1}
            />
        </mesh>
    )
}