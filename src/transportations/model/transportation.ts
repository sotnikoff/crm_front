export type TransportationFields = {
  documentNumber: string
  documentDate: string
  vehicle: string
  driver: string
  loadingAddress: string
  unloadingAddress: string
  consignee: string
  distance: string
  cargo: string
  netWeight: string
}

export type Transportation = TransportationFields & { id: string }
