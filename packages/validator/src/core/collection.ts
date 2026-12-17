import { isPrimitiveType, isRecord } from './guards'
import { Schema } from './schema'
import type { TypeOf } from './types'
import { mergeIntersection, type UnionToIntersection } from './utils'

export class ArraySchema<TItemSchema extends Schema<any>> extends Schema<
  TypeOf<TItemSchema>[]
> {
  type = 'array' as const
  constructor(public items: TItemSchema) {
    super()
  }

  parse(v: unknown): TypeOf<TItemSchema>[] {
    if (!Array.isArray(v)) throw new Error(`Expected an array`)

    for (const item of v) {
      this.items.parse(item)
    }

    return v
  }
}

export class IntersectionSchema<
  T extends readonly Schema<any>[],
> extends Schema<UnionToIntersection<TypeOf<T[number]>>> {
  #items: T
  constructor(items: T) {
    super()
    this.#items = items
  }

  parse(v: unknown): UnionToIntersection<TypeOf<T[number]>> {
    let results: unknown[] = []
    let intersection
    this.#items.forEach((schema) => {
      const result = schema.parse(v)

      results.push(result)
    })

    if (results.length < 1) throw new Error('Error during validation')

    intersection = results[0]
    for (let i = 1; i < results.length; i++) {
      intersection = mergeIntersection(intersection, results[i])
    }
    return intersection as UnionToIntersection<TypeOf<T[number]>>
  }
}
