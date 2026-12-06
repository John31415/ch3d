export function InsertedPoint({ point, colors }) {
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