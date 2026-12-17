import { Link } from 'react-router-dom'
import { buildSeries } from '../figures.js'
import SeriesChart from './SeriesChart.jsx'

function FigurePanel({ figure, history }) {
    const status = figure.status === 'Experimental' ? 'is-experimental' : 'is-proved'

    return (
        <figure className="exp-figure">
            <h3>{figure.title}</h3>
            <span className={`status-badge ${status}`}>{figure.status}</span>
            <SeriesChart figure={figure} series={buildSeries(figure, history)} />
            <figcaption>
                {figure.teaches} {figure.note}{' '}
                {figure.link && <Link to={figure.link}>See Analysis</Link>}
            </figcaption>
        </figure>
    )
}

export default FigurePanel
