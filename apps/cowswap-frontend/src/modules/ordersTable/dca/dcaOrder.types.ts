export interface DcaOpenPart {
  number: number
  until: string
  amount: string
  explorerUrl?: string
}

export interface DcaPartCounts {
  filled: number
  skipped?: number
  open?: number
  scheduled?: number
}
