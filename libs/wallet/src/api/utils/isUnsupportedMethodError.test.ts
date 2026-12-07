import { MethodNotFoundRpcError, RpcRequestError, UnsupportedProviderMethodError } from 'viem'

import { isUnsupportedMethodError } from './isUnsupportedMethodError'

describe('isUnsupportedMethodError', () => {
  it.each([
    new MethodNotFoundRpcError(new Error('nope'), { method: 'wallet_getCapabilities' }),
    new UnsupportedProviderMethodError(new Error('nope')),
    new Error('Missing or invalid. request() method: wallet_getCapabilities'),
    new Error("-32601: method [wallet_getCapabilities] doesn't has corresponding handler"),
    new Error('EthereumProvider does not support calling wallet_getCapabilities'),
    new Error('Method not found'),
    new Error('this request method is not supported'),
    new Error('method is not available'),
    new Error('Method "wallet_getCapabilities" is not supported.'),
    new Error('could not coalesce error (error={ "message": "Unsupported method: wallet_getCapabilities" })'),
    new Error('wrapper', { cause: Object.assign(new Error('opaque'), { code: -32601 }) }),
  ])('detects %s', (error) => {
    expect(isUnsupportedMethodError(error)).toBe(true)
  })

  it.each([
    new Error('Too Many Requests'),
    new Error('An unknown RPC error occurred.'),
    new TypeError('u.getAccounts is not a function'),
    new RpcRequestError({ body: {}, url: 'https://rpc', error: { code: -32000, message: 'header not found' } }),
    'string error',
    null,
  ])('ignores %s', (error) => {
    expect(isUnsupportedMethodError(error)).toBe(false)
  })
})
