
import assert from 'node:assert/strict'
import { afterEach, describe, it, vi } from 'vitest'
import {
    cleanup,
    fireEvent,
    render,
    screen,
} from '@testing-library/react'
import PointCloudControls from './PointCloudControls.jsx'

afterEach(() => {
    cleanup()
})

function createProps(overrides = {}) {
    return {
        pointCount: 20,
        setPointCount: vi.fn(),
        seed: 42,
        setSeed: vi.fn(),
        ...overrides,
    }
}

describe('PointCloudControls', () => {
    it('renders the point cloud configuration', () => {
        const props = createProps()

        render(<PointCloudControls {...props} />)

        assert.ok(
            screen.getByRole('heading', {
                name: 'Point cloud configuration',
            }),
        )
        assert.ok(screen.getByText('INPUT'))
        assert.ok(screen.getByText('Number of points'))
        assert.ok(screen.getByText('Random seed'))
        assert.ok(screen.getByText('20'))
    })

    it('configures the point count slider with the expected limits', () => {
        const props = createProps({
            pointCount: 35,
        })

        render(<PointCloudControls {...props} />)

        const slider = screen.getByRole('slider')

        assert.equal(slider.min, '4')
        assert.equal(slider.max, '100')
        assert.equal(slider.value, '35')
    })

    it('calls setPointCount with the selected numeric value', () => {
        const props = createProps()

        render(<PointCloudControls {...props} />)

        const slider = screen.getByRole('slider')

        fireEvent.change(slider, {
            target: { value: '75' },
        })

        assert.equal(props.setPointCount.mock.calls.length, 1)
        assert.equal(props.setPointCount.mock.calls[0][0], 75)
    })

    it('renders the current random seed', () => {
        const props = createProps({
            seed: 123,
        })

        render(<PointCloudControls {...props} />)

        const seedInput = screen.getByRole('spinbutton')

        assert.equal(seedInput.value, '123')
    })

    it('calls setSeed with a valid integer', () => {
        const props = createProps()

        render(<PointCloudControls {...props} />)

        const seedInput = screen.getByRole('spinbutton')

        fireEvent.change(seedInput, {
            target: { value: '2026' },
        })

        assert.equal(props.setSeed.mock.calls.length, 1)
        assert.equal(props.setSeed.mock.calls[0][0], 2026)
    })

    it('ignores an empty seed value', () => {
        const props = createProps()

        render(<PointCloudControls {...props} />)

        const seedInput = screen.getByRole('spinbutton')

        fireEvent.change(seedInput, {
            target: { value: '' },
        })

        assert.equal(props.setSeed.mock.calls.length, 0)
    })

    it('ignores non-integer seed values', () => {
        const props = createProps()

        render(<PointCloudControls {...props} />)

        const seedInput = screen.getByRole('spinbutton')

        fireEvent.change(seedInput, {
            target: { value: '12.5' },
        })

        assert.equal(props.setSeed.mock.calls.length, 0)
    })

    it('increments the current seed when Generate is clicked', () => {
        const props = createProps()

        render(<PointCloudControls {...props} />)

        fireEvent.click(
            screen.getByRole('button', { name: 'Generate' }),
        )

        assert.equal(props.setSeed.mock.calls.length, 1)

        const updater = props.setSeed.mock.calls[0][0]

        assert.equal(typeof updater, 'function')
        assert.equal(updater(42), 43)
        assert.equal(updater(100), 101)
        assert.equal(updater(-1), 0)
    })
})
