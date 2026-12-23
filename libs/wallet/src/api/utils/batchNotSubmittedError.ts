/**
 * Thrown when a batch fails a local check, so the wallet never received it.
 * Any other error is ambiguous: the wallet may have accepted the batch.
 */
export class BatchNotSubmittedError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BatchNotSubmittedError'
  }
}
