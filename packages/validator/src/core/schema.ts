import { ValidationError, type TypeOf, type ValidationIssue } from './types'
import { createIssue } from './primitives'
import { actualTypeOf, isRecord } from './guards'

export abstract class Schema<TOutput> {
  protected abstract execute(
    value: unknown,
    ctx: ExecuteContext
  ): ValidationResult<TOutput>

  validate(v: unknown): boolean {
    const result = this.execute(v, { path: [], abortEarly: true })
    if (!result.ok) return false

    return true
  }

  parse(v: unknown): TOutput {
    const result = this.execute(v, { path: [], abortEarly: false })
    if (!result.ok) throw new ValidationError(result.error)

    return result.data
  }

  safeParse(v: unknown): ValidationResult<TOutput> {
    return this.execute(v, { path: [], abortEarly: false })
  }

  protected executeChild<T>(
    schema: Schema<T>,
    v: unknown,
    ctx: ExecuteContext
  ): ValidationResult<T> {
    return schema.execute(v, ctx)
  }

  optional() {
    return new OptionalSchema<TOutput>(this)
  }
}

export class OptionalSchema<TOutput> extends Schema<TOutput | undefined> {
  constructor(public inner: Schema<TOutput>) {
    super()
  }

  protected execute(
    v: unknown,
    ctx: ExecuteContext
  ): ValidationResult<TOutput | undefined> {
    if (v === undefined) return { ok: true, data: undefined }
    return this.executeChild(this.inner, v, ctx)
  }
}

export class UnknownSchema extends Schema<unknown> {
  constructor() {
    super()
  }

  protected override execute(
    v: unknown,
    ctx: ExecuteContext
  ): ValidationResult<unknown> {
    return {
      ok: true,
      data: v,
    }
  }
}

export class AnySchema extends Schema<any> {
  constructor() {
    super()
  }

  protected override execute(
    v: any,
    ctx: ExecuteContext
  ): ValidationResult<any> {
    return {
      ok: true,
      data: v as any,
    }
  }
}

export class InstanceOfSchema<T> extends Schema<T> {
  constructor(public _class: new (...args: any[]) => T) {
    super()
  }

  protected override execute(
    v: unknown,
    ctx: ExecuteContext
  ): ValidationResult<T> {
    if (v instanceof this._class) {
      return {
        ok: true,
        data: v as T,
      }
    }

    return {
      ok: false,
      error: [
        createIssue({
          code: 'invalid_type',
          path: ctx.path,
          expected: actualTypeOf(this._class),
          received: actualTypeOf(v),
        }),
      ],
    }
  }
}

export class RecordSchema<
  K extends Schema<PropertyKey>,
  T extends Schema<any>,
> extends Schema<Record<TypeOf<K>, TypeOf<T>>> {
  constructor(public items: [K, T]) {
    super()
  }

  protected override execute(
    v: unknown,
    ctx: ExecuteContext
  ): ValidationResult<Record<TypeOf<K>, TypeOf<T>>> {
    const issues: ValidationIssue[] = []
    let data = {} as Record<TypeOf<K>, TypeOf<T>>

    if (!isRecord(v)) {
      const issue = createIssue({
        code: 'invalid_type',
        path: ctx.path,
        expected: 'record',
        received: actualTypeOf(v),
      })

      return {
        ok: false,
        error: [issue],
      }
    }

    for (const key of Reflect.ownKeys(v)) {
      const keyResult = this.executeChild(this.items[0], key, {
        abortEarly: ctx.abortEarly,
        path: [...ctx.path, key],
      })
      if (!keyResult.ok) {
        if (ctx.abortEarly) return keyResult
        issues.push(...keyResult.error)
      }
      const valueResult = this.executeChild(this.items[1], v[key], {
        abortEarly: ctx.abortEarly,
        path: [...ctx.path, key],
      })
      if (!valueResult.ok) {
        if (ctx.abortEarly) return valueResult

        issues.push(...valueResult.error)
      }

      if (keyResult.ok && valueResult.ok) {
        data[keyResult.data as TypeOf<K>] = valueResult.data
      }
    }

    if (issues.length > 0) {
      return {
        ok: false,
        error: issues,
      }
    }

    return {
      ok: true,
      data,
    }
  }
}

export type ValidationResult<T> =
  | {
      ok: true
      data: T
    }
  | {
      ok: false
      error: ValidationIssue[]
    }

export interface ExecuteContext {
  readonly path: PropertyKey[]
  abortEarly: boolean
}
