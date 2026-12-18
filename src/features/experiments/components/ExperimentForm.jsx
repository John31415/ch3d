import { DISTRIBUTIONS } from '../../../algorithms/geometry/distributions.js'
import { estimateSeconds, LIMITS } from '../config.js'
import { STRINGS } from '../strings.js'

const LABELS = { cube: 'Cube (uniform)', ball: 'Ball (uniform)', sphere: 'Sphere (surface)' }

function ExperimentForm({ value, onChange, onSubmit, onCancel, running }) {
    const field = name => ({
        id: `experiment-${name}`,
        value: value[name],
        disabled: running,
        onChange: event => onChange({ ...value, [name]: event.target.value }),
    })
    const seconds = estimateSeconds(value)

    return (
        <form className="exp-form" noValidate onSubmit={event => { event.preventDefault(); onSubmit() }}>
            <label>Distribution
                <select {...field('distribution')}>
                    {DISTRIBUTIONS.map(d => <option key={d} value={d}>{LABELS[d]}</option>)}
                </select>
            </label>
            <label>Point counts
                <input type="text" {...field('pointCounts')} />
            </label>
            <label>Repetitions
                <input type="number" min="1" max={LIMITS.maxRepetitions} {...field('repetitions')} />
            </label>
            <label>Base seed
                <input type="number" min="0" {...field('baseSeed')} />
            </label>
            {running
                ? <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
                : <button type="submit" className="secondary-button is-primary">Run experiments</button>}
            <p className="exp-hint">
                Up to {LIMITS.maxSizes} sizes from {LIMITS.minPoints} to {LIMITS.maxPoints}, comma-separated.{' '}
                {seconds !== null && STRINGS.estimate(seconds)}
            </p>
        </form>
    )
}

export default ExperimentForm
