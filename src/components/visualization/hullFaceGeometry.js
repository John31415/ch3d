import * as THREE from 'three'

export function buildHullFaceGeometry(face, vertexMap) {
    const vertices = face.vertexIds.map((id) => vertexMap.get(id))

    // A face cannot be rendered if one of its vertices is missing.
    if (vertices.some((vertex) => !vertex)) {
        console.warn('HullFace: missing vertex in snapshot', {
            faceId: face.id,
            vertexIds: face.vertexIds,
            availableVertexIds: [...vertexMap.keys()],
        })

        return null
    }

    const positions = vertices.flatMap(({ position }) => [
        position.x,
        position.y,
        position.z,
    ])

    const geometry = new THREE.BufferGeometry()

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3),
    )

    geometry.computeVertexNormals()

    return geometry
}