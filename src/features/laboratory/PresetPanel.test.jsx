import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import PresetPanel from './PresetPanel.jsx'
import { findPreset } from './presets.js'
import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import { createSeededRandom } from '../../algorithms/geometry/pointCloud.js'

afterEach(cleanup)

const okRun = (preset) => ({
    points: preset.points,
    result: computeConvexHull3D(preset.points, { random: createSeededRandom(1) }),
})

describe('PresetPanel', () => {
    it('offers the random cloud and every preset, and reports a choice', () => {
        const onPresetChange = vi.fn()
        const preset = findPreset('cube')
        render(
            <PresetPanel preset={null} onPresetChange={onPresetChange}
                seed={42} setSeed={() => { }} run={okRun(preset)} />,
        )
        const select = screen.getByLabelText('Input')
        expect(select.options.length).toBe(10)
        fireEvent.change(select, { target: { value: 'on-face' } })
        expect(onPresetChange).toHaveBeenCalledWith('on-face')
    })

    it('shows the measured outcome and this run for an order-dependent preset', () => {
        const preset = findPreset('on-face')
        render(
            <PresetPanel preset={preset} onPresetChange={() => { }}
                seed={1} setSeed={() => { }} run={okRun(preset)} />,
        )
        expect(screen.queryByText(/237 of 300/) === null).toBe(false)
        expect(screen.queryByText(/This run:/) === null).toBe(false)
    })

    it('does not show the seed controls in random mode', () => {
        const preset = findPreset('cube')
        render(
            <PresetPanel preset={null} onPresetChange={() => { }}
                seed={1} setSeed={() => { }} run={okRun(preset)} />,
        )
        expect(screen.queryByText('Try another order') === null).toBe(true)
    })
})