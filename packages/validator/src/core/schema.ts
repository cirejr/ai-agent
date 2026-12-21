import type { TypeOf, ValidationIssue } from './types'

export abstract class Schema<TOutput> {
  protected abstract execute(
    value: unknown,
    ctx: ExecuteContext
  ): ValidationResult<TOutput>

  parse(v: unknown): TOutput {
    //TO implement
  }

  optional() {
    return new OptionalSchema<TOutput>(this)
  }
}

export class OptionalSchema<TOutput> extends Schema<TOutput | undefined> {
  constructor(public inner: Schema<TOutput>) {
    super()
  }

  execute(v: unknown): TOutput | undefined {
    if (v === undefined) return undefined
    return this.inner.parse(v)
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
  readonly path: string[]
  abortEarly: boolean
}
