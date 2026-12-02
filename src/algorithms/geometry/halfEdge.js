export function createVertex(id, position) {
  return {
    id,
    position,
    outgoingHalfEdge: null,
  }
}

export function createFace(id, vertices) {
  if (vertices.length !== 3) {
    throw new Error('A triangular face requires exactly 3 vertices')
  }

  const face = {
    id,
    edge: null,
  }

  const edges = vertices.map((origin, i) => ({
    id: `${id}:${i}`,
    origin,
    twin: null,
    next: null,
    prev: null,
    face,
  }))

  for (let i = 0; i < 3; i++) {
    edges[i].next = edges[(i + 1) % 3]
    edges[i].prev = edges[(i + 2) % 3]

    if (!edges[i].origin.outgoingHalfEdge) {
      edges[i].origin.outgoingHalfEdge = edges[i]
    }
  }

  face.edge = edges[0]

  return { face, edges }
}

export function connectTwins(edges, { requireClosed = false } = {}) {
  const directedEdges = new Map()

  for (const edge of edges) {
    const destination = edge.next.origin
    const key = `${edge.origin.id}->${destination.id}`

    if (directedEdges.has(key)) {
      throw new Error(`Duplicate directed edge: ${key}`)
    }

    directedEdges.set(key, edge)
  }

  for (const edge of edges) {
    const destination = edge.next.origin
    const reverseKey = `${destination.id}->${edge.origin.id}`
    const twin = directedEdges.get(reverseKey)

    if (twin) {
      edge.twin = twin
      twin.twin = edge
    }
  }

  if (requireClosed) {
    const boundaryEdges = edges.filter((edge) => !edge.twin)

    if (boundaryEdges.length > 0) {
      throw new Error(
        `Mesh is not closed: ${boundaryEdges.length} boundary edges found`,
      )
    }
  }
}
