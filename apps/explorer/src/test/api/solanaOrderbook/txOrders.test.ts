import { SolverCompetitionResponse } from 'api/operator/types'
import { getSettledOrderIds, isSolanaTxSignature } from 'api/solanaOrderbook'

const SIGNATURE = '33uMNRfHariuDA8YioX9VJWjvPHJXUXdRqMiTJJQi8ZcvEcavwykfNNZSy6sSssaXGHS2MrNUiVr74EzL7ZjoGU5'
const OTHER_SIGNATURE = '5f1pZHrNgDH7AhWcPvV8JnQ4QjBJtD1THBMRALBf6MBevkqi2h63FqJPszi9ySFargpZJYdjDoyvoBks8cvDs2JM'
const SOLANA_ADDRESS = '9P5KFXQtMsvM6H2jbsL9itwJBHoVwZs7yYMZerXnhxFL'
const SOLANA_ORDER_UID = '0xca31e6b2679cdb79a6e8b4e502dc47d62f0d17b5bdabe168916ff71e30ed9eaa'
const EVM_TX_HASH = '0xf3b6ea4a2399f7da059228f01de65532b150b281aabe2df41b44bc68e93edf06'

describe('isSolanaTxSignature', () => {
  it('accepts a base58 signature', () => {
    expect(isSolanaTxSignature(SIGNATURE)).toBe(true)
    expect(isSolanaTxSignature(OTHER_SIGNATURE)).toBe(true)
  })

  it('rejects an address, an order uid and an EVM hash', () => {
    expect(isSolanaTxSignature(SOLANA_ADDRESS)).toBe(false)
    expect(isSolanaTxSignature(SOLANA_ORDER_UID)).toBe(false)
    expect(isSolanaTxSignature(EVM_TX_HASH)).toBe(false)
  })

  it('rejects characters outside the base58 alphabet', () => {
    expect(isSolanaTxSignature(`0${SIGNATURE.slice(1)}`)).toBe(false)
  })
})

describe('getSettledOrderIds', () => {
  /** Shaped as `GET /solana/api/v2/solver_competition/by_tx_hash/{signature}` answers. */
  const competition = {
    solutions: [
      { isWinner: true, txSignature: SIGNATURE, orders: [{ id: '0x01' }, { id: '0x02' }, { id: '0x01' }] },
      { isWinner: true, txSignature: OTHER_SIGNATURE, orders: [{ id: '0x03' }] },
      { isWinner: false, txSignature: null, orders: [{ id: '0x04' }] },
    ],
  } as SolverCompetitionResponse

  it('returns the orders of the solution settled by the transaction, once each', () => {
    expect(getSettledOrderIds(competition, SIGNATURE)).toEqual(['0x01', '0x02'])
  })

  it('returns nothing without a matching solution', () => {
    expect(getSettledOrderIds(competition, EVM_TX_HASH)).toEqual([])
    expect(getSettledOrderIds(undefined, SIGNATURE)).toEqual([])
  })
})
