import { RefreshCw } from 'lucide-react'
import { PRESETS } from './presets.js'
import { presetStrings as s } from './strings.js'

function describeMeasured(preset) {
    if (preset.kind === 'error') return s.rejected
    if (!preset.measured) return s.noMeasure
    return preset.measured
        .map((m) => `${m.vertices} vertices, ${m.faces} faces in ${m.runs} of 300 orders`)
        .join('; ')
}

export default function PresetPanel({ preset, onPresetChange, seed, setSeed, run }) {
    const summary = run.error
        ? null
        : `${run.result.hull.vertices.length} vertices, ${run.result.hull.faces.length} faces`

    return (
        <section className="preset-panel" aria-label="Input selection">
            <div className="preset-panel-row">
                <label className="preset-field">
                    <span>{s.inputLabel}</span>
                    <select
                        value={preset?.id ?? ''}
                        onChange={(event) => onPresetChange(event.target.value || null)}
                    >
                        <option value="">{s.randomOption}</option>
                        <optgroup label={s.groupLabel}>
                            {PRESETS.map((p) => (
                                <option key={p.id} value={p.id}>{p.label}</option>
                            ))}
                        </optgroup>
                    </select>
                </label>

                {preset && (
                    <>
                        <label className="preset-field">
                            <span>{s.orderSeed}</span>
                            <input
                                type="number"
                                value={seed}
                                onChange={(event) => {
                                    const value = Number(event.target.value)
                                    if (event.target.value !== '' && Number.isInteger(value)) {
                                        setSeed(value)
                                    }
                                }}
                            />
                        </label>
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={() => setSeed((current) => current + 1)}
                        >
                            <RefreshCw size={15} />
                            {s.tryOrder}
                        </button>
                    </>
                )}
            </div>

            {preset && (
                <div className="preset-note" aria-live="polite">
                    <p>{preset.input} {preset.outcome}</p>
                    {summary && <p className="preset-note-meta">{s.thisRun}: {summary}</p>}
                    <p className="preset-note-meta">
                        {s.measured} ({s.experimental}): {describeMeasured(preset)}
                    </p>
                </div>
            )}
        </section>
    )
}