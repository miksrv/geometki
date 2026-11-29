import { buildPastvuQuery, PASTVU_API_URL, RequestGetByBounds, RequestGetNearest } from './apiPastvu'

const requestUrl = <T extends object>(method: 'photo.getByBounds' | 'photo.giveNearestPhotos', params: T): URL =>
    new URL(buildPastvuQuery(method, params), PASTVU_API_URL)

describe('buildPastvuQuery', () => {
    it('builds a photo.getByBounds URL with encoded GeoJSON parameters', () => {
        const params: RequestGetByBounds = {
            geometry: {
                type: 'Polygon',
                coordinates: [
                    [
                        [37.29, 55.57],
                        [37.96, 55.57],
                        [37.96, 55.92],
                        [37.29, 55.92],
                        [37.29, 55.57]
                    ]
                ]
            },
            localWork: 1,
            z: 17
        }

        const url = requestUrl('photo.getByBounds', params)

        expect(url.origin).toBe('https://api.pastvu.com')
        expect(url.pathname).toBe('/api2')
        expect(Array.from(url.searchParams.keys())).toStrictEqual(['method', 'params'])
        expect(url.searchParams.get('method')).toBe('photo.getByBounds')
        expect(JSON.parse(url.searchParams.get('params')!)).toStrictEqual(params)
    })

    it('builds a photo.giveNearestPhotos URL with distance and limit', () => {
        const params: RequestGetNearest = {
            distance: 2000,
            geo: [55.75391, 37.620781],
            limit: 30
        }

        const url = requestUrl('photo.giveNearestPhotos', params)

        expect(url.origin).toBe('https://api.pastvu.com')
        expect(url.pathname).toBe('/api2')
        expect(url.searchParams.get('method')).toBe('photo.giveNearestPhotos')
        expect(JSON.parse(url.searchParams.get('params')!)).toStrictEqual(params)
    })
})
