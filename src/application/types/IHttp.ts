export interface IHttpRequest<
  TBody extends Record<string, any> | undefined = undefined,
  TRecord = undefined
> {
  body: TBody;
  headers?: Record<string, string>;
  params?: Record<string, string>;
  records?: TRecord[];
}

export interface IHttpResponse {
  statusCode: number;
  body?: Record<string, any>;
  headers?: Record<string, any>;
}
