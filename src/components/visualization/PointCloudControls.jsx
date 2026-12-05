
import { RefreshCw } from 'lucide-react'

export default function PointCloudControls({
    pointCount,
    setPointCount,
    seed,
    setSeed,
}) {
    return (
        <section className="point-cloud-controls">
            <div className="panel-heading">
                <div>
                    <span className="section-eyebrow">INPUT</span>
                    <h2>Point cloud configuration</h2>
                </div>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setSeed((current) => current + 1)}
                >
                    <RefreshCw size={15} />
                    Generate
                </button>
            </div>

            <div className="configuration-fields">
                <label className="configuration-field">
                    <span>Number of points</span>
                    <output>{pointCount}</output>

                    <input
                        type="range"
                        min="4"
                        max="100"
                        value={pointCount}
                        onChange={(event) =>
                            setPointCount(Number(event.target.value))
                        }
                    />
                </label>

                <label className="configuration-field">
                    <span>Random seed</span>

                    <input
                        type="number"
                        value={seed}
                        onChange={(event) => {
                            const value = Number(event.target.value)

                            if (
                                event.target.value !== '' &&
                                Number.isInteger(value)
                            ) {
                                setSeed(value)
                            }
                        }}
                    />
                </label>
            </div>
        </section>
    )
}
