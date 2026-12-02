
function MetricChart({
    title,
    description,
    data,
    metric,
    valueLabel,
    valueFormatter = value => value.toFixed(2),
}) {
    const width = 720
    const height = 280
    const margin = { top: 20, right: 30, bottom: 48, left: 70 }

    const chartWidth = width - margin.left - margin.right
    const chartHeight = height - margin.top - margin.bottom

    if (!data?.length) return null

    const values = data.map(item => item.metrics[metric].median)
    const maxValue = Math.max(...values, 1)
    const minValue = Math.min(0, ...values)
    const range = maxValue - minValue || 1

    const x = index =>
        margin.left +
        (data.length === 1 ? chartWidth / 2 : index * chartWidth / (data.length - 1))

    const y = value =>
        margin.top + chartHeight - ((value - minValue) / range) * chartHeight

    const points = values
        .map((value, index) => `${x(index)},${y(value)}`)
        .join(' ')

    const gridLines = 4

    return (
        <section>
            <h3>{title}</h3>
            <p>{description}</p>

            <svg
                viewBox={`0 0 ${width} ${height}`}
                role="img"
                aria-label={`${title}. ${valueLabel} según la cantidad de puntos.`}
                style={{ width: '100%', height: 'auto' }}
            >
                {Array.from({ length: gridLines + 1 }, (_, index) => {
                    const value = minValue + (range * index) / gridLines
                    const position = y(value)

                    return (
                        <g key={index}>
                            <line
                                x1={margin.left}
                                y1={position}
                                x2={width - margin.right}
                                y2={position}
                                stroke="currentColor"
                                opacity="0.15"
                                strokeDasharray="4 4"
                            />
                            <text
                                x={margin.left - 10}
                                y={position + 4}
                                textAnchor="end"
                                fontSize="11"
                                fill="currentColor"
                            >
                                {valueFormatter(value)}
                            </text>
                        </g>
                    )
                })}

                <line
                    x1={margin.left}
                    y1={margin.top}
                    x2={margin.left}
                    y2={height - margin.bottom}
                    stroke="currentColor"
                />

                <line
                    x1={margin.left}
                    y1={height - margin.bottom}
                    x2={width - margin.right}
                    y2={height - margin.bottom}
                    stroke="currentColor"
                />

                <polyline
                    points={points}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                />

                {data.map((item, index) => (
                    <g key={item.pointCount}>
                        <circle
                            cx={x(index)}
                            cy={y(values[index])}
                            r="4"
                            fill="currentColor"
                        />
                        <text
                            x={x(index)}
                            y={height - margin.bottom + 22}
                            textAnchor="middle"
                            fontSize="11"
                            fill="currentColor"
                        >
                            {item.pointCount}
                        </text>
                    </g>
                ))}

                <text
                    x={width / 2}
                    y={height - 8}
                    textAnchor="middle"
                    fontSize="12"
                    fill="currentColor"
                >
                    Number of input points
                </text>

                <text
                    transform={`translate(16 ${height / 2}) rotate(-90)`}
                    textAnchor="middle"
                    fontSize="12"
                    fill="currentColor"
                >
                    {valueLabel}
                </text>
            </svg>
        </section>
    )
}

export default MetricChart
