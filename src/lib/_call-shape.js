export function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype
}

function isIdLike(v) {
  return typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v))
}

export function outboxOptions(third, fourth) {
  if (isPlainObject(third) || fourth === undefined) return third
  return isPlainObject(fourth) ? fourth : third
}

export function insertShape(data, id, options) {
  if (isIdLike(data) && isPlainObject(id)) return { data: id, id: data, options }
  if (isPlainObject(data) && isPlainObject(id) && options === undefined) return { data, id: undefined, options: id }
  return { data, id, options }
}
