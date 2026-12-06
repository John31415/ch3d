import * as THREE from 'three'
import { Line } from '@react-three/drei'

export function HullEdge({
    edge,
    vertexMap,
    horizon,
    colors,
    selected,
    onSelect,
}) {
    const from = vertexMap.get(edge.vertexIds[0])
    const to = vertexMap.get(edge.vertexIds[1])

    if (!from || !to) return null

    const start = new THREE.Vector3(
        from.position.x,
        from.position.y,
        from.position.z,
    )

    const end = new THREE.Vector3(
        to.position.x,
        to.position.y,
        to.position.z,
    )

    const direction = new THREE.Vector3().subVectors(end, start)
    const length = direction.length()
    const midpoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5)

    const quaternion = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize(),
    )

    const handleSelect = (event) => {
        event.stopPropagation()
        onSelect?.({ type: 'edge', id: edge.id })
    }

    return (
        <group>
            <Line
                points={[
                    [start.x, start.y, start.z],
                    [end.x, end.y, end.z],
                ]}
                color={
                    selected
                        ? colors.selected
                        : horizon
                            ? colors.horizon
                            : colors.inactive
                }
                lineWidth={selected ? 5 : horizon ? 3 : 1.5}
                onClick={handleSelect}
            />

            {/* Enlarged invisible hit area for easier selection */}
            <mesh
                position={[midpoint.x, midpoint.y, midpoint.z]}
                quaternion={quaternion}
                onClick={handleSelect}
            >
                <cylinderGeometry args={[0.025, 0.025, length, 8]} />
                <meshBasicMaterial
                    transparent
                    opacity={0}
                    depthWrite={false}
                />
            </mesh>
        </group>
    )
}
