export * from './primitives'
import { actualTypeOf, isOneOf } from './guards'
import { Schema, type ExecuteContext, type ValidationResult } from './schema'
import type { Enum, IssueCodes, ValidationIssue } from './types'

export class StringSchema extends Schema<string> {
  #type = 'string' as const

  protected execute(v: unknown, ctx: ExecuteContext): ValidationResult<string> {
    if (typeof v !== 'string') {
      return {
        ok: false,
        error: [
          createIssue({
            code: 'invalid_type',
            path: ctx.path,
            expected: this.#type,
            received: typeof v,
          }),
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
          createIssue({
            code: 'invalid_type',
            path: ctx.path,
            expected: this.#type,
            received: typeof v,
          }),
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
          createIssue({
            code: 'invalid_type',
            path: ctx.path,
            expected: this.#type,
            received: typeof v,
          }),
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
          createIssue({
            code: 'invalid_type',
            path: ctx.path,
            expected: this.#type,
            received: actualTypeOf(v),
          }),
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
          createIssue({
            code: 'invalid_value',
            path: ctx.path,
            expected: this.input,
            received: v,
          }),
        ],
      }
    }

    return {
      ok: true,
      data: this.input,
    }
  }
}

export type IssueInput = {
  [K in IssueCodes]: Omit<Extract<ValidationIssue, { code: K }>, 'message'>
}[IssueCodes]

export function createIssue<T extends IssueInput>(
  issue: T
): Extract<ValidationIssue, { code: T['code'] }> {
  return {
    ...issue,
    message: formatIssueMessage(issue as unknown as ValidationIssue),
  } as unknown as Extract<ValidationIssue, { code: T['code'] }>
}

export function formatIssueMessage(issue: ValidationIssue): string {
  switch (issue.code) {
    case 'invalid_type':
      return `Invalid type: expected ${issue.expected}, received ${issue.received}`

    case 'invalid_value':
      return `Invalid value: expected ${issue.expected}, received ${issue.received}`

    case 'invalid_format':
      return `Invalid format: expected ${issue.format}`

    case 'invalid_union':
      return 'Invalid input: no union option matched'

    case 'invalid_intersection':
      return 'Invalid input: intersection validation failed'

    case 'too_small':
      return `Value must be greater than${issue.inclusive ? ' or equal to' : ''} ${issue.minimum}`

    case 'too_big':
      return `Value must be less than${issue.inclusive ? ' or equal to' : ''} ${issue.maximum}`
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
          createIssue({
            code: 'invalid_value',
            path: ctx.path,
            expected: this.enums,
            received: v,
          }),
        ],
      }
    }

    return {
      ok: true,
      data: v as TData[number],
    }
  }
}
