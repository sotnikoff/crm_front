export type TransportationFields = {
  vehicle: string
  driver: string
  loadingAddress: string
  unloadingAddress: string
  consignor: string
  consignee: string
  distance: string
  cargo: string
  netWeight: string
}

export type Transportation = TransportationFields & { id: number }
