import { Link, Route, Routes } from 'react-router'
import { AddressBookPage } from './addresses/AddressBookPage.tsx'
import { AddressBookFormPage } from './addresses/AddressBookForm.tsx'
import { createAddressRepository } from './addresses/addressRepository.ts'
import { createCounterpartyRepository } from './counterparties/counterpartyRepository.ts'
import { VehiclesPage } from './vehicles/VehiclesPage.tsx'
import { VehicleFormPage } from './vehicles/VehicleForm.tsx'
import { createVehicleRepository } from './vehicles/vehicleRepository.ts'
import { DriversPage } from './drivers/DriversPage.tsx'
import { DriverFormPage } from './drivers/DriverForm.tsx'
import { createDriverRepository } from './drivers/driverRepository.ts'
import { WaybillFormPage } from './waybills/WaybillForm.tsx'
import { WaybillsPage } from './waybills/WaybillsPage.tsx'
import { createWaybillRepository } from './waybills/waybillRepository.ts'
import { NomenclatureFormPage } from './nomenclature/NomenclatureForm.tsx'
import { NomenclaturePage } from './nomenclature/NomenclaturePage.tsx'
import { createNomenclatureRepository } from './nomenclature/nomenclatureRepository.ts'
import { createLocalStorageAdapter } from './transportations/adapters/localStorageAdapter.ts'
import { createTransportationRepository } from './transportations/repositories/transportationRepository.ts'
import { TransportationsPage } from './transportations/pages/TransportationsPage.tsx'
import { TransportationFormPage } from './transportations/pages/TransportationFormPage.tsx'

const storage: Pick<Storage, 'getItem' | 'setItem'> = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
}
const repository = createTransportationRepository(createLocalStorageAdapter(storage))
const nomenclature = createNomenclatureRepository(storage)
const addresses = createAddressRepository(storage)
const counterparties = createCounterpartyRepository(storage, addresses)
const addressBook = { counterparties, addresses }
const waybills = createWaybillRepository(storage)
const drivers = createDriverRepository(storage)
const vehicles = createVehicleRepository(storage)
const tripProps = { repository, waybills, drivers, vehicles }
const waybillFormProps = { repository: waybills, nomenclature, ...addressBook }

function App() {
  return (
    <>
      <header>
        <nav aria-label="Основная навигация">
          <strong><Link to="/">Менеджер рейсов</Link></strong>
          {' · '}<Link to="/trips">Рейсы</Link>
          {' · '}<Link to="/drivers">Водители</Link>
          {' · '}<Link to="/vehicles">Автомобили</Link>
          {' · '}<Link to="/waybills">Накладные</Link>
          {' · '}<Link to="/counterparties">Контрагенты</Link>
          {' · '}<Link to="/addresses">Адреса загрузки-погрузки</Link>
          {' · '}<Link to="/nomenclature">Номенклатура</Link>
        </nav>
        <hr />
      </header>
      <Routes>
        <Route path="/" element={
          <main>
            <h1>Главная</h1>
            <ul>
              <li><Link to="/trips/new">Создать рейс</Link></li>
              <li><Link to="/drivers/new">Добавить водителя</Link></li>
              <li><Link to="/vehicles/new">Добавить автомобиль</Link></li>
              <li><Link to="/waybills/new">Создать накладную</Link></li>
              <li><Link to="/counterparties/new">Добавить контрагента</Link></li>
              <li><Link to="/addresses/new">Добавить адрес</Link></li>
              <li><Link to="/nomenclature/new">Добавить номенклатуру</Link></li>
            </ul>
          </main>
        } />
        <Route path="/waybills" element={<WaybillsPage repository={waybills} {...addressBook} />} />
        <Route path="/waybills/new" element={<WaybillFormPage {...waybillFormProps} />} />
        <Route path="/waybills/:id/edit" element={<WaybillFormPage {...waybillFormProps} />} />
        {(['counterparties', 'addresses'] as const).map((kind) => (
          <Route key={kind} path={`/${kind}`}>
            <Route index element={<AddressBookPage key={kind} kind={kind} {...addressBook} />} />
            <Route path="new" element={<AddressBookFormPage kind={kind} {...addressBook} />} />
            <Route path=":id/edit" element={<AddressBookFormPage kind={kind} {...addressBook} />} />
          </Route>
        ))}
        <Route path="/nomenclature" element={<NomenclaturePage repository={nomenclature} />} />
        <Route path="/nomenclature/new" element={<NomenclatureFormPage repository={nomenclature} />} />
        <Route path="/nomenclature/:id/edit" element={<NomenclatureFormPage repository={nomenclature} />} />
        <Route path="/drivers" element={<DriversPage repository={drivers} />} />
        <Route path="/drivers/new" element={<DriverFormPage repository={drivers} />} />
        <Route path="/drivers/:id/edit" element={<DriverFormPage repository={drivers} />} />
        <Route path="/vehicles" element={<VehiclesPage repository={vehicles} />} />
        <Route path="/vehicles/new" element={<VehicleFormPage repository={vehicles} />} />
        <Route path="/vehicles/:id/edit" element={<VehicleFormPage repository={vehicles} />} />
        <Route path="/trips" element={<TransportationsPage {...tripProps} />} />
        <Route path="/trips/new" element={<TransportationFormPage {...tripProps} />} />
        <Route path="/trips/:id/edit" element={<TransportationFormPage {...tripProps} />} />
      </Routes>
    </>
  )
}

export default App
