import L from 'leaflet'
import 'leaflet.locatecontrol'
import 'leaflet.markercluster'
import 'leaflet.path.drag'
import 'leaflet-draw'
import 'leaflet-editable'
import 'leaflet-easybutton'
import './leaflet-offset'
import './leaflet-grayscale'
import 'leaflet.heat'

try {
  require('leaflet.gridlayer.googlemutant')
} catch {
  /* Optional dependecy not installed. Do nothing */
}

try {
  require('leaflet-boundary-canvas')
} catch {
  /* Optional dependecy not installed. Do nothing */
}

// CSS
require('../../node_modules/leaflet/dist/leaflet.css')
require('../../node_modules/leaflet-draw/dist/leaflet.draw.css')
require('../../node_modules/leaflet.markercluster/dist/MarkerCluster.css')
require('../../node_modules/leaflet.markercluster/dist/MarkerCluster.Default.css')
require('../../node_modules/leaflet-minimap/dist/Control.MiniMap.min.css')
require('../../node_modules/leaflet-easybutton/src/easy-button.css')

// FIX leaflet's default icon path problems with webpack
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png')
})

// FIX L.Canvas keeps its paths in a linked list (layer._order = { layer, prev, next }).
// When a layer ends up in Vue reactive state (e.g. map overlays), Vue walks this list
// recursively and with many features throws "too much recursion" / "Maximum call stack size exceeded".
// Non-extensible objects are not observed by Vue, and Leaflet only modifies existing properties.
const canvasInitPath = L.Canvas.prototype._initPath
L.Canvas.prototype._initPath = function (layer) {
  canvasInitPath.call(this, layer)
  Object.preventExtensions(layer._order)
}

export { L, L as default }
