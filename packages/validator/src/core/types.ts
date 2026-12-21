export * as Types from './types'

import type { OptionalSchema, Schema } from './schema'

export type Prettify<TData> = {
  [K in keyof TData]: TData[K]
} & {}

export type OptionalKeys<TProperties> = {
  [Key in keyof TProperties]: TProperties[Key] extends OptionalSchema<any>
    ? Key
    : never
}[keyof TProperties]

export type RequiredKeys<TProperties extends Record<string, Schema<any>>> = {
  [Key in keyof TProperties]: TProperties[Key] extends OptionalSchema<any>
    ? never
    : Key
}[keyof TProperties]

export type TObjectOuput<TProperties extends Record<string, Schema<any>>> =
  Prettify<
    {
      [Key in RequiredKeys<TProperties>]: TypeOf<TProperties[Key]>
    } & {
      [Key in OptionalKeys<TProperties>]?: Exclude<
        TypeOf<TProperties[Key]>,
        undefined
      >
    }
  >

export type Enum = readonly (string | number)[]

export type SchemaTuple = readonly Schema<any>[]

export type TypeOf<S extends Schema<any>> =
  S extends Schema<infer TData> ? TData : never

export type IssueCodes =
  | 'invalid_type'
  | 'invalid_value'
  | 'invalid_union'
  | 'invalid_intersection'
  | 'invalid_format'
  | 'too_small'
  | 'too_big'

export type InvalidTypeExpected =
  | 'string'
  | 'number'
  | 'int'
  | 'boolean'
  | 'bigint'
  | 'symbol'
  | 'undefined'
  | 'null'
  | 'never'
  | 'void'
  | 'date'
  | 'array'
  | 'object'
  | 'tuple'
  | 'record'
  | 'map'
  | 'set'
  | 'file'
  | 'nonoptional'
  | 'nan'
  | 'function'
  | (string & {}) // class names for instanceof

export interface IssueBase {
  readonly code: IssueCodes
  readonly path: (string | number)[]
  readonly message: string
}

export interface InvalidTypeIssue extends IssueBase {
  code: 'invalid_type'
  expected: InvalidTypeExpected
  received: InvalidTypeExpected
}

export interface InvalidValueIssue extends IssueBase {
  code: 'invalid_value'
  expected: unknown
  received: unknown
}

export interface InvalidFormatIssue extends IssueBase {
  code: 'invalid_format'
  format: string | string[]
}

export interface InvalidUnionIssue extends IssueBase {
  code: 'invalid_union'
  errors: ValidationIssue[][]
}

export interface InvalidIntersectionIssue extends IssueBase {
  code: 'invalid_intersection'
}

export interface MinIssue extends IssueBase {
  code: 'too_small'
  minimum: number | bigint
  inclusive?: boolean
  origin:
    | 'number'
    | 'int'
    | 'bigint'
    | 'date'
    | 'string'
    | 'array'
    | 'set'
    | 'file'
    | (string & {})
}

export interface MaxIssue extends IssueBase {
  code: 'too_big'
  maximum: number | bigint
  inclusive?: boolean
  origin:
    | 'number'
    | 'int'
    | 'bigint'
    | 'date'
    | 'string'
    | 'array'
    | 'set'
    | 'file'
    | (string & {})
}

export type ValidationIssue =
  | InvalidTypeIssue
  | InvalidValueIssue
  | InvalidFormatIssue
  | InvalidUnionIssue
  | InvalidIntersectionIssue
  | MinIssue
  | MaxIssue

export class ValidationError extends Error {
  constructor(
    public issues: ValidationIssue[],
    message = 'Validation Failed'
  ) {
    super(message)
    this.name = 'ValidationError'
  }
}

const empty = new ValidationError([]).message
const mess = new ValidationError([], 'something went wrong').message

console.log('empty', empty)
console.log('not empty', mess)
