import { useState } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import FigureSlider from '../../foundations/components/FigureSlider.jsx'
import { sampleCreatedFaces } from '../expectedStructure.js'
import { expectedStrings as s } from '../strings.js'
import '../../../styles/figures.css'

function ExpectedFacesFigure() {
    const [n, setN] = useState(30)
    const [seed, setSeed] = useState(42)
    const [runs, setRuns] = useState(50)
    const [out, setOut] = useState(null)

    const change = (setter) => (value) => {
        setter(value)
        setOut(null)
    }
    const run = () => setOut(sampleCreatedFaces({ pointCount: n, cloudSeed: seed, runs }))
    const dash = '\u2014'

    const readouts = [
        { label: 'n', value: n },
        { label: 'orders sampled', value: out ? out.runs : dash },
        { label: 'mean created faces', value: out ? out.mean.toFixed(1) : dash },
        { label: 'min \u2013 max', value: out ? `${out.min} \u2013 ${out.max}` : dash },
        { label: 'bound 6n \u2212 20', value: 6 * n - 20 },
        { label: 'mean \u2264 bound', value: out ? (out.mean <= out.bound ? 'yes' : 'NO') : dash },
        { label: 'largest stage mean (bound 6)', value: out ? out.maxStageMean.toFixed(2) : dash },
    ]

    return (
        <Figure
            label={s.label}
            caption={s.caption}
            readouts={readouts}
            controls={
                <>
                    <div className="fig3d-sliders">
                        <FigureSlider label="n" aria={s.sliderN} value={n} min={8} max={60}
                            text={String(n)} valueText={`${n} points`} onChange={change(setN)} />
                        <FigureSlider label="seed" aria={s.sliderSeed} value={seed} min={1} max={99}
                            text={String(seed)} valueText={`seed ${seed}`} onChange={change(setSeed)} />
                        <FigureSlider label="orders" aria={s.sliderRuns} value={runs} min={10} max={100}
                            step={10} text={String(runs)} valueText={`${runs} orders`} onChange={change(setRuns)} />
                    </div>
                    <div className="fig3d-actions">
                        <button type="button" className="figure-button" onClick={run}>{s.run}</button>
                    </div>
                </>
            }
        >
            {out ? (
                <table className="fig-table" aria-label={s.tableLabel}>
                    <thead>
                        <tr><th>faces created</th><th>stages</th><th>share</th></tr>
                    </thead>
                    <tbody>
                        {out.histogram.map(([degree, count]) => (
                            <tr key={degree}>
                                <td>{degree === 0 ? '0 (inside)' : degree}</td>
                                <td>{count}</td>
                                <td>{((100 * count) / out.samples).toFixed(1)}%</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p className="fig-vis-note">{s.stale}</p>
            )}
        </Figure>
    )
}

export default ExpectedFacesFigure