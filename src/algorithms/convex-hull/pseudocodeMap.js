// Maps the playback phases to line numbers of the CONVEXHULL pseudocode of
// de Berg et al., ch. 11.2 (lines 1-21). The numbering is the book's; the
// wording shown in the UI is our own adaptation.
//
// Key order of PHASE_LINES is meaningful: firstPhaseForLine() returns the
// first phase, in this order, that highlights a line.

export const LINE_COUNT = 21

// Highlighted in the initial state (no phase) and at the last playback state.
export const INITIAL_STATE_LINES = [3]
export const FINAL_LINES = [21]

// 6 is a comment, 14 an `else`; 12-13 (merging coplanar faces) never run.
export const NEVER_HIGHLIGHTED_LINES = [6, 12, 13, 14]

// `lines`: lines the phase performs. `early`: lines this implementation
// performs in this phase although the book performs them later.
export const PHASE_LINES = {
    'select-first-point': { lines: [1] },
    'select-second-point': { lines: [1] },
    'select-third-point': { lines: [1] },
    'select-fourth-point': { lines: [1] },
    'construct-tetrahedron': { lines: [2] },
    'initialize-conflict-graph': { lines: [4] },
    'select-point': { lines: [5] },
    'detect-visible-faces': { lines: [7] },
    'remove-visible-faces': { lines: [8], early: [20] },
    'identify-horizon': { lines: [9] },
    'create-new-faces': { lines: [10, 11, 15] },
    'update-structures': { lines: [16, 17, 18, 19] },
    'check-visibility': { lines: [7] },
    'process-interior-point': { lines: [7] },
}

// 'differs': the implementation does something different from the book.
// 'not-executed': the line is never executed by the implementation.
export const LINE_DEVIATIONS = {
    1: 'differs',
    3: 'differs',
    12: 'not-executed',
    13: 'not-executed',
    17: 'differs',
    20: 'differs',
}

export function linesForPhase(phaseId) {
    return Object.hasOwn(PHASE_LINES, phaseId) ? PHASE_LINES[phaseId] : null
}

// First phase that highlights `line`, or null (lines 3 and 21 belong to the
// initial and final states, and 6, 12, 13, 14 are never highlighted).
export function firstPhaseForLine(line) {
    for (const [id, entry] of Object.entries(PHASE_LINES)) {
        if (entry.lines.includes(line) || (entry.early ?? []).includes(line)) {
            return id
        }
    }
    return null
}
