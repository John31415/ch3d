import { DISTRIBUTIONS } from '../../../algorithms/geometry/distributions.js'
import { estimateSeconds, LIMITS } from '../config.js'
import { STRINGS } from '../strings.js'

const LABELS = { cube: 'Uniform in a cube', ball: 'Uniform in a ball', sphere: 'Uniform on a sphere' }

function ExperimentForm({ value, onChange, onSubmit, onCancel, running }) {
    const field = name => ({
        id: `experiment-${name}`,
        value: value[name],
        disabled: running,
        onChange: event => onChange({ ...value, [name]: event.target.value }),
    })
    const seconds = estimateSeconds(value)

    return (
        <form noValidate onSubmit={event => { event.preventDefault(); onSubmit() }}>
            <div>
                <label htmlFor="experiment-distribution">Distribution</label>
                <select {...field('distribution')}>
                    {DISTRIBUTIONS.map(d => <option key={d} value={d}>{LABELS[d]}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="experiment-pointCounts">Point counts</label>
                <input type="text" {...field('pointCounts')} />
                <small>
                    Comma-separated, {LIMITS.minPoints} to {LIMITS.maxPoints}, at most {LIMITS.maxSizes} values.
                </small>
            </div>
            <div>
                <label htmlFor="experiment-repetitions">Repetitions per input size</label>
                <input type="number" min="1" max={LIMITS.maxRepetitions} {...field('repetitions')} />
            </div>
            <div>
                <label htmlFor="experiment-baseSeed">Base seed</label>
                <input type="number" min="0" {...field('baseSeed')} />
            </div>
            {seconds !== null && <p>{STRINGS.estimate(seconds)}</p>}
            <button type="submit" disabled={running}>Run experiments</button>
            {running && <button type="button" onClick={onCancel}>Cancel</button>}
        </form>
    )
}

export default ExperimentForm
