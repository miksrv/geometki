module.exports = {
    apps: [
        {
            args: 'start',
            autorestart: true,
            env: {
                // Fewer glibc malloc arenas: the image optimizer (sharp) otherwise bloats RSS
                // far beyond the JS heap on a 1 CPU VPS
                MALLOC_ARENA_MAX: '2',
                NODE_ENV: 'production',
                PORT: 3005,
                // At most two images resized at once (sharp runs on the libuv pool), the rest wait
                // in a queue instead of all holding decoded pixels in memory together
                UV_THREADPOOL_SIZE: '2',
                // One libvips thread per image: on 1 CPU more threads add memory, not speed
                VIPS_CONCURRENCY: '1'
            },
            // Fork, not cluster: in cluster mode PM2 hands the env to the worker after the start,
            // too late for glibc to read MALLOC_ARENA_MAX
            exec_mode: 'fork',
            instances: 1,
            max_memory_restart: '800M',
            name: 'geometki.com',
            script: 'server.js',
            watch: false
        }
    ]
}
