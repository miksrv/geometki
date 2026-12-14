const { i18n } = require('./next-i18next.config.js')
const { version } = require('./package.json')

/** @type {import('next').NextConfig} */
const nextConfig = {
    // `next dev` would otherwise write AGENTS.md / CLAUDE.md here; the root CLAUDE.md covers the client
    agentRules: false,
    // Inlined as a plain string at build time: importing package.json from a component
    // would ship the whole file (every dependency and script) in the client chunks
    env: {
        NEXT_PUBLIC_APP_VERSION: version
    },
    // The categories page is gone (the catalogue lives in the client, see CLAUDE.md →
    // Categories): its indexed URL goes to the places listing instead of a 404
    async redirects() {
        return [
            { destination: '/places', permanent: true, source: '/categories' },
            // 1.19.0: the profile tabs of bookmarks, visits and collections were merged into "Места"
            // and the overview (the query, e.g. `page`, is carried over)
            {
                destination: '/users/:id/places?show=visited',
                has: [{ key: 'view', type: 'query', value: 'places' }],
                permanent: true,
                source: '/users/:id/visited'
            },
            { destination: '/users/:id/places?show=visited', permanent: true, source: '/users/:id/visited' },
            { destination: '/users/:id/places?show=bookmarks', permanent: true, source: '/users/:id/bookmarks' },
            // Temporary: a person's collections may come back to the profile at this address
            { destination: '/users/:id', permanent: false, source: '/users/:id/collections' },
            // 2.0.0: the awards moved into the head of the profile, the progress into the card of each
            { destination: '/users/:id', permanent: true, source: '/users/:id/achievements' },
            // 2.0.0: the queue of letters is a part of the mailings
            { destination: '/admin/mailings', permanent: true, source: '/admin/sending-mail' }
        ]
    },
    // robots.txt and search consoles point to /sitemap.xml; the page is pages/sitemap.tsx.
    // On production nginx rewrites it too, this keeps it working without that (local, other
    // hosts). No `locale: false`: with it the destination misses the internal locale prefix and
    // 404s; /en/sitemap.xml serves the same document, both locales are in it
    async rewrites() {
        return [{ destination: '/sitemap', source: '/sitemap.xml' }]
    },
    // The service worker must not stay in the HTTP cache: a stale copy delays the next release
    async headers() {
        return [
            {
                headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }],
                source: '/sw.js'
            }
        ]
    },
    i18n: { ...i18n, localeDetection: false },
    // Authorization does not work in this mode
    reactStrictMode: false,
    images: {
        // https://nextjs.org/docs/pages/api-reference/components/image
        remotePatterns: [
            {
                hostname: 'api.geometki.com',
                port: '',
                protocol: 'https'
            },
            {
                hostname: 'geometki.com',
                port: '',
                protocol: 'https'
            },
            {
                hostname: 'miksoft.pro',
                port: '',
                protocol: 'https'
            },
            {
                hostname: 'localhost',
                port: '8080',
                protocol: 'http'
            }
        ],
        // The optimizer answers 400 to any width, quality or format outside these lists, so a bot
        // cannot order heavy variants: no 2048/3840 widths and no AVIF (several times heavier to
        // encode than WebP), which ran the 1.5 GB VPS out of memory
        deviceSizes: [640, 750, 828, 1080, 1200, 1920],
        qualities: [50, 75],
        formats: ['image/webp'],
        // unoptimized - When true, the source image will be served as-is instead of changing quality,
        // size, or format. Defaults to false.
        unoptimized: false
    },
    output: 'standalone',
    // The Markdown texts of static pages (client/content, read at run time by
    // utils/content.server.tsx) go into the standalone bundle with the pages that read them
    outputFileTracingIncludes: {
        '/about': ['./content/about.*.md'],
        '/game/help': ['./content/game-help.*.md'],
        '/rules': ['./content/rules.*.md']
    },
    trailingSlash: false,

    transpilePackages: ['@uiw/react-md-editor', 'leaflet'],

    // Type-check only the app sources during build, tests are covered by Jest
    typescript: {
        tsconfigPath: 'tsconfig.build.json'
    }
}

module.exports = nextConfig
