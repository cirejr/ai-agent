export * from './primitives'
import { actualTypeOf, isOneOf, isRecord } from './guards'
import { Schema, type ExecuteContext, type ValidationResult } from './schema'
import type { Enum, InvalidTypeIssue, TObjectOuput, TypeOf } from './types'

export class StringSchema extends Schema<string> {
  #type = 'string' as const

  protected execute(v: unknown, ctx: ExecuteContext): ValidationResult<string> {
    if (typeof v !== 'string') {
      return {
        ok: false,
        error: [
          {
            code: 'invalid_type',
            path: ctx.path,
            expected: this.#type,
            received: typeof v,
            message: `Invalid type: expected: ${this.#type}, received: ${typeof v}`,
          },
        ],
      }
    }

    return {
      ok: true,
      data: v,
    }
  }
}

export class NumberSchema extends Schema<number> {
  #type = 'number' as const

  protected execute(v: unknown, ctx: ExecuteContext): ValidationResult<number> {
    if (typeof v !== 'number') {
      return {
        ok: false,
        error: [
          {
            code: 'invalid_type',
            path: ctx.path,
            expected: this.#type,
            received: typeof v,
            message: `Invalid type: expected: ${this.#type}, received: ${typeof v}`,
          },
        ],
      }
    }

    return {
      ok: true,
      data: v,
    }
  }
}

export class BooleanSchema extends Schema<boolean> {
  #type = 'boolean' as const

  protected execute(
    v: unknown,
    ctx: ExecuteContext
  ): ValidationResult<boolean> {
    if (typeof v !== 'boolean') {
      return {
        ok: false,
        error: [
          {
            code: 'invalid_type',
            path: ctx.path,
            expected: this.#type,
            received: typeof v,
            message: `Invalid type: expected: ${this.#type}, received: ${typeof v}`,
          },
        ],
      }
    }

    return {
      ok: true,
      data: v,
    }
  }
}

export class NullSchema extends Schema<null> {
  #type = 'null' as const

  protected execute(v: unknown, ctx: ExecuteContext): ValidationResult<null> {
    if (v !== null) {
      return {
        ok: false,
        error: [
          {
            code: 'invalid_type',
            path: ctx.path,
            expected: this.#type,
            received: actualTypeOf(v),
            message: `Invalid type: expected: ${this.#type}, received: ${actualTypeOf(v)}`,
          },
        ],
      }
    }

    return {
      ok: true,
      data: v,
    }
  }
}

export class LiteralSchema<TData> extends Schema<TData> {
  private input: TData

  constructor(input: TData) {
    super()
    this.input = input
  }

  protected execute(v: unknown, ctx: ExecuteContext): ValidationResult<TData> {
    if (this.input !== v) {
      return {
        ok: false,
        error: [
          {
            code: 'invalid_value',
            path: ctx.path,
            expected: this.input,
            received: v,
            message: `Invalid value: expected: ${this.input}, received: ${v}`,
          },
        ],
      }
    }

    return {
      ok: true,
      data: this.input,
    }
  }
}

export class EnumSchema<TData extends Enum> extends Schema<TData[number]> {
  constructor(public enums: TData) {
    super()
  }

  protected execute(
    v: unknown,
    ctx: ExecuteContext
  ): ValidationResult<TData[number]> {
    if (!isOneOf(v, this.enums)) {
      return {
        ok: false,
        error: [
          {
            code: 'invalid_value',
            path: ctx.path,
            expected: this.enums,
            received: v,
            message: `Invalid value: expected: ${this.enums}, received: ${v}`,
          },
        ],
      }
    }

    return {
      ok: true,
      data: v as TData[number],
    }
  }
}
