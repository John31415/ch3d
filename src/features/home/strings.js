// UI text for the Home page (English interface).

export const heroStrings = {
    pause: 'Pause rotation',
    resume: 'Resume rotation',
    describe: ({ n, h, faces, edges, seed }) =>
        `Orthographic view of the convex hull of ${n} random points ` +
        `(seed ${seed}): ${h} vertices, ${faces} triangular faces and ` +
        `${edges} edges. Dashed lines are edges hidden behind the surface; ` +
        `hollow rings are points inside the hull.`,
}
