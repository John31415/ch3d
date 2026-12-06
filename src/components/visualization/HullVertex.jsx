export function HullVertex({
    vertex,
    colors,
    selected,
    onSelect,
}) {
    const { x, y, z } = vertex.position

    return (
        <mesh
            position={[x, y, z]}
            onClick={(event) => {
                event.stopPropagation()
                onSelect?.({ type: 'vertex', id: vertex.id })
            }}
        >
            <sphereGeometry
                args={[selected ? 0.045 : 0.025, 16, 16]}
            />
            <meshStandardMaterial
                color={selected ? colors.selected : colors.hull}
                emissive={selected ? colors.selected : colors.hull}
                emissiveIntensity={selected ? 0.5 : 0.1}
            />
        </mesh>
    )
}