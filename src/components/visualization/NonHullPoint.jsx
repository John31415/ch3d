
export function NonHullPoint({ point, colors, selected, onSelect }) {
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
                args={[selected ? 0.05 : 0.025, 16, 16]}
            />
            <meshStandardMaterial
                color={selected ? colors.selected : colors.interior}
                emissive={selected ? colors.selected : colors.interior}
                emissiveIntensity={selected ? 0.4 : 0.03}
                transparent={!selected}
                opacity={selected ? 1 : 0.65}
            />
        </mesh>
    )
}
