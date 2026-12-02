export function createPoint(id, x, y, z) {
  return {
    id,
    x,
    y,
    z,
  }
}

export function createFace(id, vertexIds) {
  if (vertexIds.length !== 3) {
    throw new Error('A triangular face must have exactly three vertices')
  }

  return {
    id,
    vertexIds: [...vertexIds],
    adjacentFaceIds: [],
    conflictPointIds: [],
  }
}

export function createHull() {
  return {
    points: [],
    faces: [],
    edges: [],
  }
}
