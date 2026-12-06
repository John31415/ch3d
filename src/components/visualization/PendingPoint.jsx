export function PendingPoint({ point, colors, selected, onSelect }) {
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