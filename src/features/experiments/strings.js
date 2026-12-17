export const STRINGS = {
    empty: 'No results yet. Choose a configuration and run the experiments.',
    cancelled: 'Run cancelled. Nothing from that run was kept.',
    workerFailed: 'The background worker stopped unexpectedly.',
    progress: (done, total) => `Running: ${done} of ${total} runs completed.`,
    estimate: seconds => `Estimated time: up to about ${seconds} s (sphere, reference laptop).`,
}
