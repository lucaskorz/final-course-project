import type { IHttpRequest, IHttpResponse } from "./IHttp";

export interface IController<
  TBody extends Record<string, any> | undefined = undefined,
  TRecord = undefined
> {
  handler(request: IHttpRequest<TBody, TRecord>): Promise<IHttpResponse>;
}
