import length from '@turf/length'
import area from '@turf/area'
import L from './leaflet.js'

export function pathLength (latlngs) {
  return length(L.polyline(latlngs).toGeoJSON(), { units: 'kilometers' }) * 1000
}

export function roundLength (meters) {
  return Math.round(meters * 100) / 100
}

export function polygonArea (layer) {
  return area(layer.toGeoJSON())
}

export function cumulativeLengths (latlngs) {
  const totals = [0]
  for (let i = 1; i < latlngs.length; i++) {
    totals.push(totals[i - 1] + pathLength([latlngs[i - 1], latlngs[i]]))
  }
  return totals
}
