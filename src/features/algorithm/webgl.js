// True when the browser can create a WebGL context. jsdom returns false.
export function hasWebGL() {
    try {
        const canvas = document.createElement('canvas')
        return Boolean(
            canvas.getContext('webgl2') || canvas.getContext('webgl'),
        )
    } catch {
        return false
    }
}