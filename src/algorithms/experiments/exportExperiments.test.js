import { describe, it, expect, vi, afterEach } from 'vitest'
import {
    createExperimentCsv,
    downloadExperimentCsv,
} from './exportExperiments.js'

const batchFixture = {
    configuration: {
        pointCounts: [20, 30],
        repetitions: 2,
        baseSeed: 42,
        min: -1,
        max: 1,
    },
    results: [
        {
            pointCount: 20,
            repetition: 1,
            seed: 42,
            elapsedMs: 1.5,
            hullVertices: 8,
            hullEdges: 18,
            hullFaces: 12,
            processedPoints: 20,
            externalInsertions: 7,
            interiorPoints: 13,
            totalVisibleFaces: 15,
            totalHorizonEdges: 21,
            maxActiveFaces: 12,
            finalConflictCount: 0,
        },
        {
            pointCount: 30,
            repetition: 2,
            seed: 43,
            elapsedMs: 2.5,
            hullVertices: 10,
            hullEdges: 24,
            hullFaces: 16,
            processedPoints: 30,
            externalInsertions: 9,
            interiorPoints: 21,
            totalVisibleFaces: 20,
            totalHorizonEdges: 28,
            maxActiveFaces: 16,
            finalConflictCount: 0,
        },
    ],
    summaries: [],
}

describe('createExperimentCsv', () => {
    it('exports experiment metadata and all individual runs', () => {
        const csv = createExperimentCsv(batchFixture)
        const lines = csv.split('\n')

        expect(lines.slice(0, 4)).toEqual([
            'baseSeed,42',
            'repetitions,2',
            'minCoordinate,-1',
            'maxCoordinate,1',
        ])

        expect(lines[5]).toBe(
            'pointCount,repetition,seed,elapsedMs,hullVertices,hullEdges,hullFaces,processedPoints,externalInsertions,interiorPoints,totalVisibleFaces,totalHorizonEdges,maxActiveFaces,finalConflictCount,distribution,createdFaces,totalCreatedFaces,conflictChecks,conflictSum,visibilityTests,orientationTests',
        )

        expect(lines[6]).toBe(
            '20,1,42,1.5,8,18,12,20,7,13,15,21,12,0,,,,,,,',
        )

        expect(lines[7]).toBe(
            '30,2,43,2.5,10,24,16,30,9,21,20,28,16,0,,,,,,,',
        )
    })

    it('exports all experiment metrics in the expected order', () => {
        const csv = createExperimentCsv(batchFixture)
        const header = csv.split('\n')[5]

        expect(header.split(',')).toEqual([
            'pointCount',
            'repetition',
            'seed',
            'elapsedMs',
            'hullVertices',
            'hullEdges',
            'hullFaces',
            'processedPoints',
            'externalInsertions',
            'interiorPoints',
            'totalVisibleFaces',
            'totalHorizonEdges',
            'maxActiveFaces',
            'finalConflictCount',
            'distribution',
            'createdFaces',
            'totalCreatedFaces',
            'conflictChecks',
            'conflictSum',
            'visibilityTests',
            'orientationTests',
        ])
    })

    it('exports empty results without adding data rows', () => {
        const csv = createExperimentCsv({
            configuration: batchFixture.configuration,
            results: [],
        })

        expect(csv.split('\n')).toHaveLength(6)
        expect(csv.endsWith('orientationTests')).toBe(true)
    })

    it('converts null and undefined values to empty fields', () => {
        const batch = {
            configuration: batchFixture.configuration,
            results: [{
                pointCount: 10,
                repetition: 1,
                seed: 42,
                elapsedMs: null,
                hullVertices: undefined,
            }],
        }

        const lines = createExperimentCsv(batch).split('\n')

        expect(lines[6]).toBe('10,1,42,,,,,,,,,,,,,,,,,,')
    })

    it('escapes commas, quotes and line breaks in field values', () => {
        const batch = {
            configuration: {
                baseSeed: 'seed,42',
                repetitions: 1,
                min: -1,
                max: 1,
            },
            results: [{
                pointCount: '20,30',
                repetition: 1,
                seed: 42,
                elapsedMs: 'value "quoted"',
                hullVertices: 'line\nbreak',
                hullEdges: 'carriage\rreturn',
            }],
        }

        const csv = createExperimentCsv(batch)

        expect(csv).toContain('"seed,42"')
        expect(csv).toContain('"20,30"')
        expect(csv).toContain('"value ""quoted"""')
        expect(csv).toContain('"line\nbreak"')
        expect(csv).toContain('"carriage\rreturn"')
    })

    it('rejects invalid batches', () => {
        expect(() => createExperimentCsv(null)).toThrow(TypeError)
        expect(() => createExperimentCsv({ results: null })).toThrow(TypeError)
        expect(() => createExperimentCsv({ results: {} })).toThrow(TypeError)
    })
})


describe('downloadExperimentCsv', () => {
    afterEach(() => {
        vi.restoreAllMocks()
        vi.unstubAllGlobals()
    })


    it('creates and downloads a UTF-8 CSV file', async () => {
        const createObjectURL = vi.fn(() => 'blob:test-url')
        const revokeObjectURL = vi.fn()

        vi.stubGlobal('URL', {
            createObjectURL,
            revokeObjectURL,
        })

        let clickedLink = null

        vi.spyOn(
            HTMLAnchorElement.prototype,
            'click',
        ).mockImplementation(function () {
            clickedLink = this
        })

        downloadExperimentCsv(batchFixture)

        expect(createObjectURL).toHaveBeenCalledOnce()

        const blob = createObjectURL.mock.calls[0][0]

        expect(blob).toBeInstanceOf(Blob)
        expect(blob.type).toBe('text/csv;charset=utf-8;')

        const bytes = new Uint8Array(await blob.arrayBuffer())

        // Verify the UTF-8 BOM bytes.
        expect([...bytes.slice(0, 3)]).toEqual([
            0xEF,
            0xBB,
            0xBF,
        ])

        // Verify the CSV content after the BOM.
        expect(new TextDecoder().decode(bytes.slice(3))).toBe(
            createExperimentCsv(batchFixture),
        )

        expect(clickedLink).toBeInstanceOf(HTMLAnchorElement)
        expect(clickedLink.href).toBe('blob:test-url')
        expect(clickedLink.download).toMatch(
            /^ch3d-experiments-.*\.csv$/,
        )

        expect(document.body.contains(clickedLink)).toBe(false)

        expect(revokeObjectURL).toHaveBeenCalledOnce()
        expect(revokeObjectURL).toHaveBeenCalledWith('blob:test-url')
    })


    it('rejects invalid batches without creating a download', () => {
        const createObjectURL = vi.fn()
        const revokeObjectURL = vi.fn()

        vi.stubGlobal('URL', {
            createObjectURL,
            revokeObjectURL,
        })

        expect(() => downloadExperimentCsv(null)).toThrow(TypeError)

        expect(createObjectURL).not.toHaveBeenCalled()
        expect(revokeObjectURL).not.toHaveBeenCalled()
    })
})
