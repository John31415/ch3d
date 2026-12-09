function FigureSlider({ label, aria, value, min, max, step = 1, text, valueText, onChange }) {
    return (
        <label className={`fig3d-slider${label.length > 3 ? ' is-wide-label' : ''}`}>
            <span>{label}</span>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                aria-label={aria}
                aria-valuetext={valueText}
                onChange={(e) => onChange(Number(e.target.value))}
            />
            <span className="fig3d-slider-value" aria-hidden="true">{text ?? value}</span>
        </label>
    )
}

export default FigureSlider