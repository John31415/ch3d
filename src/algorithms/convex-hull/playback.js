
export class HullPlayback {
    constructor(snapshots) {
        if (!Array.isArray(snapshots) || snapshots.length === 0) {
            throw new Error('At least one snapshot is required')
        }

        this.snapshots = snapshots
        this.currentIndex = 0
        this.playing = false
    }

    get current() {
        return this.snapshots[this.currentIndex]
    }

    get index() {
        return this.currentIndex
    }

    get length() {
        return this.snapshots.length
    }

    get isFirst() {
        return this.currentIndex === 0
    }

    get isLast() {
        return this.currentIndex === this.snapshots.length - 1
    }

    get progress() {
        return this.snapshots.length === 1
            ? 1
            : this.currentIndex / (this.snapshots.length - 1)
    }

    next() {
        if (this.isLast) return this.current

        this.currentIndex++
        return this.current
    }

    previous() {
        if (this.isFirst) return this.current

        this.currentIndex--
        return this.current
    }

    goTo(index) {
        if (!Number.isInteger(index)) {
            throw new TypeError('Snapshot index must be an integer')
        }

        if (index < 0 || index >= this.snapshots.length) {
            throw new RangeError('Snapshot index is out of bounds')
        }

        this.currentIndex = index
        return this.current
    }

    first() {
        return this.goTo(0)
    }

    last() {
        return this.goTo(this.snapshots.length - 1)
    }

    play() {
        if (this.isLast) {
            this.first()
        }

        this.playing = true
        return this.current
    }

    pause() {
        this.playing = false
        return this.current
    }

    toggle() {
        return this.playing ? this.pause() : this.play()
    }

    advance() {
        if (!this.playing) return this.current

        if (this.isLast) {
            this.pause()
            return this.current
        }

        return this.next()
    }
}
