import axios from 'axios'
import isEqualWith from 'lodash/isEqualWith.js'
import Vue from 'vue'

// Vue 2.6 has no markRaw. Vue does not walk into an object that already has an observer (__ob__),
// so we attach an "empty" one: the object reference stays reactive wherever it is stored, but its
// contents are not (e.g. Leaflet layers with thousands of features). Vue.set keeps working on it.
const { Observer, Dep } = (_ => {
  const ob = Vue.observable({}).__ob__
  return { Observer: ob.constructor, Dep: ob.dep.constructor }
})()

export function markRaw (obj) {
  if (obj && typeof obj === 'object' && !Object.prototype.hasOwnProperty.call(obj, '__ob__') && Object.isExtensible(obj)) {
    const ob = Object.create(Observer.prototype)
    ob.value = obj
    ob.dep = new Dep()
    ob.vmCount = 0
    Object.defineProperty(obj, '__ob__', {
      value: ob,
      enumerable: false,
      writable: true,
      configurable: true
    })
  }
  return obj
}

export function noop () {
  // No operation. Does nothing
}

export function wait (n) {
  return new Promise(resolve => setTimeout(resolve, n))
}

export function delay () {
  return wait(0)
}

export function isVoid (value) {
  return value === null || value === void 0
}

export function xor (a, b) {
  return !a !== !b
}

export function xnor (a, b) {
  return !a === !b
}

export function set (obj, key, value) {
  obj[key] = value
  return value
}

export function unique () {
  if (window.Symbol) {
    return Symbol('')
  } else {
    const r = {}
    Object.defineProperty(r, '_', {
      enumerable: true,
      configurable: false,
      writable: false,
      value: Date.now()
    })
    return Object.freeze(r)
  }
}

export function fromEntries (iterable) {
  // From https://github.com/feross/fromentries/blob/29b52a850bb3a47c390937631c2638edf3443942/index.js (under MIT)
  return [...iterable]
    .reduce((obj, { 0: key, 1: val }) => Object.assign(obj, { [key]: val }), {})
}

export function* reverse (arr) {
  for (let i = arr.length - 1; i >= 0; --i) {
    yield arr[i]
  }
}

export function split (arr, callback) {
  const a = []
  const b = []
  for (let v of arr) {
    (callback(v) ? a : b).push(v)
  }
  return [a, b]
}

export function regexEscape (v) {
  // https://stackoverflow.com/a/3561711
  return v.replace(/[-\\^$*+?.()|[\]{}]/g, '\\$&')
}

export function createEnum (elements, ordered = false) {
  const values = ordered ? elements.map((_, i) => i) : elements.map(e => Symbol(e))

  const result = {}
  values.forEach(value => { result[value] = value })
  elements.forEach((e, i) => { result[e] = values[i] })
  return Object.freeze(result)
}

export function cloneClean (obj, allowEmptyString = true) {
  if (!allowEmptyString && obj === '') {
    return null
  } else if (obj === null || typeof obj !== 'object') {
    return obj
  }

  let result = obj.constructor()

  for (const key in obj) {
    if (!key.startsWith('__') && !key.startsWith('$')) {
      result[key] = cloneClean(obj[key], allowEmptyString)
    }
  }

  return result
}

function ignoreKey (key) {
  return typeof key === 'string' && (key.startsWith('__') || key.startsWith('$'))
}

export function isCleanEqual (a, b) {
  return isEqualWith(a, b, (aValue, bValue, key) => ignoreKey(key) ? true : undefined)
}

export function strContains (a, b) {
  if (a === null || a === void 0 || b === null || b === void 0) {
    return false
  }

  if (a === '') {
    return a === b
  }

  if (a === b) {
    return true
  } else {
    return a.toString().toLowerCase().includes(b.toString().toLowerCase())
  }
}

export function escapeRegex (unsafe) {
  return unsafe.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function escapeHtml (unsafe) {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function defineValue (obj, n, value) {
  return Object.defineProperty(obj, n, {
    enumerable: true,
    configurable: true,
    writable: true,
    value
  })
}
export function delayPropertyDefinition (obj, n, callback) {
  Object.defineProperty(obj, n, {
    enumerable: true,
    configurable: true,
    get () {
      const value = callback()
      defineValue(obj, n, value)
      return value
    },
    set (value) {
      defineValue(obj, n, value)
      return value
    }
  })
}

export function waitUntil (f, t = 1000) {
  return new Promise((resolve, reject) => {
    let done = false
    const looper = setInterval(function () {
      try {
        if (f.apply(this) && !done) {
          done = true
          clearInterval(looper)
          resolve()
        }
      } catch (e) {
        done = true
        clearInterval(looper)
        reject(e)
      }
    }, t)
  })
}

export const INTERNAL_PROPERTY = Object.freeze({
  configurable: true,
  enumerable: false,
  writable: false
})

export function isPart (object, part) {
  return Object.entries(part).every(([key, value]) => {
    const objectValue = object[key]
    if (isVoid(value)) {
      return isVoid(object[key])
    } else if (typeof value === 'object') {
      return typeof value === 'object' && isPart(objectValue, value)
    } else {
      return objectValue === value
    }
  })
}

export function registerAccessLog (self) {
  let apiUrl = self.$config.accesslogs?.url
  if (!apiUrl) {
    return
  }
  var config = {
    timeout: 10000,
    headers: {
      'Content-type': 'application/x-www-form-urlencoded'
    },
    params: {
      username: self.$store.state.auth.username
    }
  }

  axios.get(apiUrl, config)
    .then(() => {
      console.log('Access log registered')
    })
    .catch(error => {
      console.log(error)
    })
}
