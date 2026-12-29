export function isRecord(v: unknown): v is Record<PropertyKey, unknown> {
  if (v == null || typeof v !== 'object') {
    return false
  }

  return true
}

export function isOneOf(v: unknown, array: readonly unknown[]) {
  if (!array.includes(v)) return false

  return true
}

/*export function actualTypeOf(v: unknown) {
  const type = typeof v
  if (type === 'object') {
    if (Array.isArray(v)) return 'array'
    if (v == null) return 'null'
  }

  return type
}*/

export function actualTypeOf(value: unknown) {
  if (value === null) {
    return 'null'
  }
  const baseType = typeof value
  // Primitive types
  if (!['object', 'function'].includes(baseType)) {
    return baseType
  }

  // Symbol.toStringTag often specifies the "display name" of the
  // object's class. It's used in Object.prototype.toString().
  if (
    (typeof value === 'object' && value !== null) ||
    typeof value === 'function'
  ) {
    const tag = (value as { [Symbol.toStringTag]?: unknown })[
      Symbol.toStringTag
    ]
    if (typeof tag === 'string') return tag.toLowerCase()
  }

  // If it's a function whose source code starts with the "class" keyword
  if (baseType === 'function') {
    const fn = value as Function

    if (Function.prototype.toString.call(fn).startsWith('class')) {
      return 'class'
    }

    const className = fn.name
    if (className) return className.toLowerCase()
  }

  // The name of the constructor; for example `Array`, `GeneratorFunction`,
  // `Number`, `String`, `Boolean` or `MyCustomClass`
  const className = (value as { constructor?: { name?: string } }).constructor
    ?.name

  if (typeof className === 'string' && className !== '') {
    return className.toLowerCase()
  }

  // At this point there's no robust way to get the type of value,
  // so we use the base implementation.
  return baseType
}

export function isPrimitiveType(v: unknown) {
  const type = actualTypeOf(v)
  if (
    type == 'function' ||
    type == 'symbol' ||
    type == 'object' ||
    type == 'array'
  ) {
    return false
  } else return true
}
