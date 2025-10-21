import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import Map from './Map'

// Mock the loader module with dynamic behavior per test
const hasAmapKeyMock = vi.fn()
const loadAMapMock = vi.fn()

vi.mock('./amapLoader', () => ({
  hasAmapKey: () => hasAmapKeyMock(),
  loadAMap: () => loadAMapMock()
}))

const AMapStub: any = { __instances: [] }

class MapStub {
  options: any
  added: any[] = []
  handlers: Record<string, Function[]> = {}
  constructor(_container: HTMLElement, options: any) {
    this.options = options
    AMapStub.__instances.push(this)
  }
  add(objs: any[]) {
    this.added.push(...objs)
  }
  on(evt: string, cb: Function) {
    this.handlers[evt] = this.handlers[evt] || []
    this.handlers[evt].push(cb)
  }
  trigger(evt: string, payload: any) {
    ;(this.handlers[evt] || []).forEach((fn) => fn(payload))
  }
}

class MarkerStub {
  public position: [number, number]
  public label?: string
  constructor({ position, label }: any) {
    this.position = position
    this.label = label
  }
  setMap(_m: any) {
    // noop
  }
}

AMapStub.Map = MapStub as any
AMapStub.Marker = MarkerStub as any

beforeEach(() => {
  hasAmapKeyMock.mockReset()
  loadAMapMock.mockReset()
  AMapStub.__instances = []
})

describe('Map component', () => {
  it('renders fallback when key is missing', () => {
    hasAmapKeyMock.mockReturnValue(false)

    render(<Map />)

    expect(screen.getByRole('alert')).toHaveTextContent('missing VITE_AMAP_KEY')
    expect(loadAMapMock).not.toHaveBeenCalled()
  })

  it('creates markers when provided via props', async () => {
    hasAmapKeyMock.mockReturnValue(true)
    loadAMapMock.mockResolvedValue(AMapStub)

    render(<Map markers={[{ position: [1, 2] }, { position: [3, 4] }]} />)

    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument())

    const mapInstance = AMapStub.__instances.at(-1)
    expect(mapInstance.added.length).toBe(2)
    // Ensure the created markers have the correct positions
    const positions = mapInstance.added.map((m: any) => m.position)
    expect(positions).toEqual([[1, 2], [3, 4]])
  })

  it('adds current location marker when showCurrentLocation is true', async () => {
    hasAmapKeyMock.mockReturnValue(true)
    loadAMapMock.mockResolvedValue(AMapStub)

    const originalGeo = navigator.geolocation
    // @ts-ignore
    navigator.geolocation = {
      getCurrentPosition: (success: any) => success({ coords: { longitude: 100, latitude: 20 } })
    }

    render(<Map showCurrentLocation />)

    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument())

    const mapInstance = AMapStub.__instances.at(-1)
    expect(mapInstance.added.length).toBe(1)
    expect(mapInstance.added[0].label).toBe('You')

    // @ts-ignore
    navigator.geolocation = originalGeo
  })

  it('invokes onLocationPick on map click with lnglat array', async () => {
    hasAmapKeyMock.mockReturnValue(true)
    loadAMapMock.mockResolvedValue(AMapStub)

    const onPick = vi.fn()

    render(<Map onLocationPick={onPick} />)

    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument())

    const mapInstance = AMapStub.__instances.at(-1)
    mapInstance.trigger('click', { lnglat: [8, 9] })

    expect(onPick).toHaveBeenCalledWith([8, 9])
  })

  it('shows route overlay placeholder when route is provided', async () => {
    hasAmapKeyMock.mockReturnValue(true)
    loadAMapMock.mockResolvedValue(AMapStub)

    render(<Map route={{ path: [[1, 1], [2, 2]] }} />)

    await waitFor(() => expect(screen.queryByTestId('loading')).not.toBeInTheDocument())

    expect(screen.getByTestId('route-placeholder')).toBeInTheDocument()
  })
})
