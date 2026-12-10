export type TransportationFields = {
  vehicle: string
  vehicleId?: string
  driver: string
  driverId?: string
  distance: string
  loadingWeight: string
  unloadingWeight: string
  waybillIds: string[]
}

export type Transportation = TransportationFields & { id: number }
