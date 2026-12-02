export function subtract(a, b) {
  return {
    x: a.x - b.x,
    y: a.y - b.y,
    z: a.z - b.z,
  }
}

export function dot(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

export function cross(a, b) {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  }
}

export function magnitude(v) {
  return Math.sqrt(dot(v, v))
}

export function normalize(v) {
  const length = magnitude(v)

  if (length === 0) {
    throw new Error('Cannot normalize a zero vector')
  }

  return {
    x: v.x / length,
    y: v.y / length,
    z: v.z / length,
  }
}
