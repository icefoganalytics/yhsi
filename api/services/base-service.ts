type HasNoArgsConstructor<T> = T extends { new (): unknown } ? true : false

// Preserve declared optional parameters; inherited rest arguments still mean no service arguments.
export type CleanConstructorParameters<T extends typeof BaseService> =
  HasNoArgsConstructor<T> extends true
    ? ConstructorParameters<T> extends Required<ConstructorParameters<T>>
      ? []
      : ConstructorParameters<T>
    : ConstructorParameters<T>

export class BaseService {
  constructor(..._args: never[]) {}

  static perform<T extends typeof BaseService>(
    this: T,
    ...args: CleanConstructorParameters<T>
  ): ReturnType<InstanceType<T>["perform"]>
  static perform<Args extends unknown[], Result>(
    this: new (...args: Args) => { perform(): Result },
    ...args: Args
  ): Result {
    const instance = new this(...args)
    return instance.perform()
  }

  perform(): unknown {
    throw new Error("Not Implemented")
  }
}

export default BaseService

// Type Testing - keeping until I have real tests implemented
// class AsyncService extends BaseService {
//   private param1: number

//   constructor(param1: number) {
//     super()
//     this.param1 = param1
//   }

//   async perform(): Promise<string[]> {
//     return ["async-string1", "async-string2"]
//   }
// }

// class NonAsyncService extends BaseService {
//   perform(): string {
//     return "non-async-string"
//   }
// }

// const param1 = 77
// AsyncService.perform(param1).then((result: string[]) => {
//   logger.log(result)
// })

// const result = NonAsyncService.perform()
// logger.log(result)
