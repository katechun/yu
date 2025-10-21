import { http, HttpResponse } from 'msw'
import { SeaConditions, Voyage } from '../api/types'

const cities = ['HongKong', 'Shenzhen', 'Xiamen'] as const

function seedRandom(seed: string){
  let h = 2166136261 >>> 0
  for (let i=0;i<seed.length;i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => (h = Math.imul(h ^ (h>>>13), 16777619)) >>> 0
}

function conditions(city: string, date: string): SeaConditions{
  const rnd = seedRandom(city+date)
  const wave = (rnd()%120)/100 + 0.3 // 0.3 - 1.5
  const wind = (rnd()%250)/10 // 0 - 25 kts
  const tideStates: SeaConditions['tide'][] = ['rising','falling','slack']
  const moonPhases: SeaConditions['moonPhase'][] = ['new','waxing','full','waning']
  const score = Math.max(10, Math.min(100, Math.round(110 - wind*2 - wave*15)))
  return {
    city,
    date,
    waveHeightM: Number(wave.toFixed(1)),
    windKts: Number(wind.toFixed(0)),
    tide: tideStates[rnd()%3],
    moonPhase: moonPhases[rnd()%4],
    score
  }
}

const voyagesData: Voyage[] = (()=>{
  const data: Voyage[] = []
  const targets = ['tuna','snapper','grouper','mackerel']
  let id = 1
  for (const city of cities){
    for (let d=0; d<10; d++){
      const date = new Date(); date.setDate(date.getDate()+d)
      for(let i=0;i<4;i++){
        const priceBase = 300 + (i*50) + (d*5)
        const early = priceBase
        const late = priceBase + 80
        const seatsTotal = 10 + ((i+d)%6)
        const seatsAvailable = Math.max(0, seatsTotal - ((i*2 + d) % seatsTotal))
        const t = targets[(i+d)%targets.length]
        data.push({
          id: String(id++),
          city,
          date: date.toISOString().slice(0,10),
          targetFish: [t],
          seatsTotal,
          seatsAvailable,
          tags: [i%2===0? 'family-friendly':'experienced-only', d%3===0? 'early-bird': ''] .filter(Boolean),
          description: `${city} voyage focusing on ${t}. Enjoy a day at sea!`,
          priceTiers: [
            { label: 'Early Bird', price: early },
            { label: 'Late', price: late }
          ],
          captain: `Captain ${(city[0])} ${i}`,
          boat: `${city} Runner ${i+1}`,
          schedule: { depart: '06:00', return: '16:00' }
        })
      }
    }
  }
  return data
})()

function filterVoyages(params: URLSearchParams){
  let list = voyagesData.slice()
  const city = params.get('city') || undefined
  const date = params.get('date') || undefined
  const target = params.get('target') || undefined
  const minPrice = params.get('minPrice') ? Number(params.get('minPrice')) : undefined
  const maxPrice = params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined
  const page = params.get('page') ? Number(params.get('page')) : 1
  const pageSize = params.get('pageSize') ? Number(params.get('pageSize')) : 10

  if (city) list = list.filter(v => v.city === city)
  if (date) list = list.filter(v => v.date === date)
  if (target) list = list.filter(v => v.targetFish.includes(target))
  if (minPrice != null) list = list.filter(v => Math.min(...v.priceTiers.map(p=>p.price)) >= minPrice)
  if (maxPrice != null) list = list.filter(v => Math.min(...v.priceTiers.map(p=>p.price)) <= maxPrice)

  const total = list.length
  const start = (page-1)*pageSize
  const items = list.slice(start, start+pageSize)
  const hasMore = start + items.length < total

  return { items, total, page, pageSize, hasMore }
}

export const handlers = [
  http.get('/api/sea', ({ request }) => {
    const url = new URL(request.url)
    const city = url.searchParams.get('city') || 'HongKong'
    const date = url.searchParams.get('date') || new Date().toISOString().slice(0,10)
    return HttpResponse.json(conditions(city, date))
  }),
  
  http.get('/api/voyages', ({ request }) => {
    const url = new URL(request.url)
    return HttpResponse.json(filterVoyages(url.searchParams))
  }),

  http.get('/api/voyages/:id', ({ params }) => {
    const item = voyagesData.find(v => v.id === String(params.id))
    if (!item) return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    return HttpResponse.json(item)
  })
]
