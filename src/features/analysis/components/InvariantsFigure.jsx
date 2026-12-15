import { useState } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import FigureSlider from '../../foundations/components/FigureSlider.jsx'
import { verifyInvariants } from '../verifyInvariants.js'
import { invariantStrings as s } from '../strings.js'
import '../../../styles/figures.css'

function InvariantsFigure() {
    const [n, setN] = useState(30)
    const [seed, setSeed] = useState(42)
    const [out, setOut] = useState(null)

    const change = (setter) => (value) => {
        setter(value)
        setOut(null)
    }
    const run = () => setOut(verifyInvariants({ pointCount: n, seed }))

    const badHull = out ? out.rows.filter((r) => !r.hullValid).length : 0
    const badGraph = out ? out.rows.filter((r) => !r.graphValid).length : 0

    const readouts = [
        { label: 'n', value: n },
        { label: 'seed', value: seed },
        { label: 'stages checked', value: out ? out.rows.length : '\u2014' },
        { label: 'I1 failures', value: out ? badHull : '\u2014' },
        { label: 'I2 failures', value: out ? badGraph : '\u2014' },
        { label: 'verdict', value: out ? (out.allValid ? s.verdictOk : s.verdictBad) : '\u2014' },
    ]

    return (
        <Figure
            label={s.label}
            caption={s.caption}
            readouts={readouts}
            controls={
                <>
                    <div className="fig3d-sliders">
                        <FigureSlider label="n" aria={s.sliderN} value={n} min={5} max={60}
                            text={String(n)} valueText={`${n} points`} onChange={change(setN)} />
                        <FigureSlider label="seed" aria={s.sliderSeed} value={seed} min={1} max={99}
                            text={String(seed)} valueText={`seed ${seed}`} onChange={change(setSeed)} />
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
                        <tr><th>r</th><th>faces</th><th>pending</th><th>I1</th><th>I2</th></tr>
                    </thead>
                    <tbody>
                        {out.rows.map((row) => (
                            <tr key={row.r}>
                                <td>{row.r}</td>
                                <td>{row.faces}</td>
                                <td>{row.pending}</td>
                                <td>{row.hullValid ? s.ok : s.fail}</td>
                                <td>{row.graphValid ? s.ok : s.fail}</td>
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

export default InvariantsFigure