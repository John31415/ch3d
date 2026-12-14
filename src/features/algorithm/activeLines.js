import {
    FINAL_LINES,
    INITIAL_STATE_LINES,
    linesForPhase,
} from '../../algorithms/convex-hull/pseudocodeMap.js'

// Lines to highlight for a playback state. `early` is the subset that this
// implementation performs earlier than the book does.
export function activeLines({ phaseId = null, isInitial = false, isFinal = false }) {
    const active = new Set()
    const early = new Set()

    if (isInitial) {
        for (const line of INITIAL_STATE_LINES) active.add(line)
    }

    const entry = phaseId ? linesForPhase(phaseId) : null
    if (entry) {
        for (const line of entry.lines) active.add(line)
        for (const line of entry.early ?? []) {
            active.add(line)
            early.add(line)
        }
    }

    if (isFinal) {
        for (const line of FINAL_LINES) active.add(line)
    }

    return { active, early }
}
