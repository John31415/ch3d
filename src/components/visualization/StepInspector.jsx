
export default function StepInspector({ snapshot, totalSnapshots }) {
    if (!snapshot) return null

    const isInitial = snapshot.step === 0
    const point = snapshot.insertedPoint

    return (
        <section>
            <h2>Iteration details</h2>

            <p>
                Step: {snapshot.step} / {totalSnapshots - 1}
            </p>

            {isInitial ? (
                <p>Initial tetrahedron constructed.</p>
            ) : (
                <>
                    <h3>Processed point</h3>
                    <p>ID: {point?.id}</p>

                    {point && (
                        <p>
                            Coordinates: (
                            {point.position.x.toFixed(3)}, {' '}
                            {point.position.y.toFixed(3)}, {' '}
                            {point.position.z.toFixed(3)}
                            )
                        </p>
                    )}

                    <p>
                        Outside current hull: {snapshot.inserted ? 'Yes' : 'No'}
                    </p>
                </>
            )}

            <h3>Geometric changes</h3>

            <ul>
                <li>Current vertices: {snapshot.vertices.length}</li>
                <li>Current edges: {snapshot.edges.length}</li>
                <li>Current faces: {snapshot.faces.length}</li>
                <li>Visible faces: {snapshot.visibleFaces?.length ?? 0}</li>
                <li>Horizon edges: {snapshot.horizon.length}</li>
                <li>Created faces: {snapshot.createdFaceIds.length}</li>
            </ul>

            {!isInitial && (
                <>
                    <h3>Horizon</h3>

                    {snapshot.horizon.length === 0 ? (
                        <p>Empty: the point was inside or on the hull.</p>
                    ) : (
                        <ul>
                            {snapshot.horizon.map((edge, index) => (
                                <li key={`${edge.from}-${edge.to}-${index}`}>
                                    {edge.from} → {edge.to}
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}
        </section>
    )
}
