import { PSEUDOCODE_LINES } from '../pseudocodeLines.js'
import { PSEUDOCODE_STRINGS as S } from '../strings.js'
import {
    LINE_DEVIATIONS,
    firstPhaseForLine,
} from '../../../algorithms/convex-hull/pseudocodeMap.js'
import { activeLines } from '../activeLines.js'
import '../../../styles/algorithm.css'

function counterFor(line, counters) {
    if (counters === null || counters === undefined) return null
    if (line === 7) return S.counters.visible(counters.visibleFaces)
    if (line === 9) return S.counters.horizon(counters.horizonEdges)
    if (line === 17) return S.counters.candidates(counters.candidates)
    return null
}

export function PseudocodeNotes() {
    const noted = PSEUDOCODE_LINES.filter((line) => S.notes[line.n])

    return (
        <dl className="pseudocode-notes">
            {noted.map((line) => (
                <div key={line.n}>
                    <dt>Line {line.n}</dt>
                    <dd>{S.notes[line.n]}</dd>
                </div>
            ))}
        </dl>
    )
}

function PseudocodeBlock({
    phaseId = null,
    isInitial = false,
    isFinal = false,
    counters = null,
    onSelectLine = null,
    showNotes = true,
}) {
    const { active, early } = activeLines({ phaseId, isInitial, isFinal })

    return (
        <figure className="pseudocode-block">
            <figcaption className="pseudocode-caption">
                <strong>{S.title}</strong>
                <span>{S.source}</span>
            </figcaption>

            <ol className="pseudocode-lines" aria-label={S.title}>
                {PSEUDOCODE_LINES.map((line) => {
                    const deviation = LINE_DEVIATIONS[line.n] ?? null
                    const isActive = active.has(line.n)
                    const isEarly = early.has(line.n)
                    const counter = counterFor(line.n, counters)
                    const canJump =
                        typeof onSelectLine === 'function' &&
                        firstPhaseForLine(line.n) !== null

                    const classes = ['pseudocode-line']
                    if (isActive) classes.push('is-active')
                    if (isEarly) classes.push('is-early')
                    if (line.kind === 'comment') classes.push('is-comment')
                    if (deviation === 'not-executed') classes.push('is-not-executed')
                    if (deviation === 'differs') classes.push('is-differs')

                    const text = (
                        <span
                            className="pseudocode-text"
                            style={{ paddingInlineStart: `${line.indent * 1.25}rem` }}
                        >
                            {line.text}
                        </span>
                    )

                    return (
                        <li
                            key={line.n}
                            id={`pseudocode-line-${line.n}`}
                            className={classes.join(' ')}
                            aria-current={isActive ? 'step' : undefined}
                        >
                            <span className="pseudocode-marker" aria-hidden="true">
                                {isActive ? '▶' : ''}
                            </span>
                            <span className="pseudocode-number">{line.n}</span>
                            {canJump ? (
                                <button
                                    type="button"
                                    className="pseudocode-jump"
                                    aria-label={S.jump(line.n)}
                                    onClick={() => onSelectLine(line.n)}
                                >
                                    {text}
                                </button>
                            ) : (
                                text
                            )}
                            <span className="pseudocode-tags">
                                {counter ? (
                                    <span className="pseudocode-counter">{counter}</span>
                                ) : null}
                                {deviation === 'not-executed' ? (
                                    <span className="pseudocode-badge">{S.badges.notExecuted}</span>
                                ) : null}
                                {deviation === 'differs' ? (
                                    <span className="pseudocode-badge">{S.badges.differs}</span>
                                ) : null}
                                {isEarly ? (
                                    <span className="pseudocode-badge">{S.badges.early}</span>
                                ) : null}
                            </span>
                        </li>
                    )
                })}
            </ol>

            {showNotes ? <PseudocodeNotes /> : null}
        </figure>
    )
}

export default PseudocodeBlock
