// Which conflict-graph state to show for a playback phase. Pure: works on
// plain snapshot data (see snapshot.js). Extracted unchanged from Laboratory.jsx.
export function graphForPhase(currentSnapshot, previousSnapshot, phase) {
    if (!phase || !previousSnapshot) {
        return currentSnapshot?.conflictGraph
    }

    const stages = currentSnapshot.conflictGraphStages

    switch (phase.id) {
        case 'select-point':
        case 'detect-visible-faces':
            return previousSnapshot.conflictGraph

        case 'remove-visible-faces':
        case 'identify-horizon':
            return stages?.['conflicts-removed'] ?? previousSnapshot.conflictGraph

        case 'create-new-faces':
            return stages?.['faces-added'] ?? previousSnapshot.conflictGraph

        case 'update-structures':
        case 'process-interior-point':
        default:
            return currentSnapshot.conflictGraph
    }
}