import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Box } from 'lucide-react'
import HeroHull from '../features/home/HeroHull'
import ResultsTable from '../features/home/ResultsTable'
import { HERO_SIZE, measureTable, runSeeded } from '../features/home/homeData.js'
import { homeStrings as s } from '../features/home/strings.js'
import { sectionPath } from '../hooks/useSectionScroll'

function Home() {
    const snapshot = useMemo(() => runSeeded(HERO_SIZE).snapshots.at(-1), [])
    const rows = useMemo(() => measureTable(), [])

    return (
        <div className="home">
            <section className="home-hero" aria-labelledby="home-title">
                <div className="home-hero-copy">
                    <span className="section-eyebrow">{s.eyebrow}</span>
                    <h1 id="home-title">{s.title}</h1>
                    <p className="home-lead">{s.lead}</p>

                    <div className="home-actions">
                        <Link to="/laboratory" className="home-button is-primary">
                            <Box size={16} strokeWidth={1.8} aria-hidden="true" />
                            {s.view3d}
                        </Link>
                        <Link
                            to={sectionPath('/foundations', 'convex-hull')}
                            className="home-button"
                        >
                            {s.readFoundations}
                        </Link>
                    </div>
                </div>

                <HeroHull snapshot={snapshot} />
            </section>

            <section className="home-section" aria-labelledby="home-results">
                <h2 id="home-results">{s.tableTitle}</h2>
                <p className="home-intro">{s.tableIntro}</p>
                <ResultsTable rows={rows} />
                <p className="home-note">{s.tableNote}</p>
            </section>

            <section className="home-section" aria-labelledby="home-levels">
                <h2 id="home-levels">{s.levelsTitle}</h2>
                <ol className="home-levels">
                    {s.levels.map((level, index) => (
                        <li key={level.key}>
                            <span className="home-level-number">
                                {String(index + 1).padStart(2, '0')}
                            </span>
                            <h3>{level.name}</h3>
                            <p>{level.text}</p>
                            <Link
                                className="home-link"
                                to={
                                    level.section
                                        ? sectionPath(level.path, level.section)
                                        : level.path
                                }
                            >
                                {level.action}
                                <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
                            </Link>
                        </li>
                    ))}
                </ol>
            </section>
        </div>
    )
}

export default Home
