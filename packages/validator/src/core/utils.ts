import { isPrimitiveType, isRecord } from './guards'

export type UnionToIntersection<U> = (
  U extends unknown ? (arg: U) => void : never
) extends (arg: infer I) => void
  ? I
  : never

export function mergeIntersection(a: unknown, b: unknown): unknown {
  // Primitives
  if (isPrimitiveType(a) && isPrimitiveType(b)) {
    if (a === b) return a
    throw new Error('Incompatible intersection values')
  }

  // Arrays
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      throw new Error('Incompatible array lengths')
    }

    return a.map((item, index) => mergeIntersection(item, b[index]))
  }

  // Plain objects
  if (isRecord(a) && isRecord(b)) {
    const result = { ...a }

    for (const [key, value] of Object.entries(b)) {
      if (key in result) {
        result[key] = mergeIntersection(result[key], value)
      } else {
        result[key] = value
      }
    }

    return result
  }

  throw new Error('Incompatible intersection values')
}
