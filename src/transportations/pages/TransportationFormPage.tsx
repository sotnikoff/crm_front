import { useState } from 'react'
import type { DriverRepository } from '../../drivers/driverRepository.ts'
import type { VehicleRepository } from '../../vehicles/vehicleRepository.ts'
import { Link, useNavigate, useParams } from 'react-router'
import { emptyFields, fields } from './fields.ts'
import type { TransportationRepository } from '../repositories/transportationRepository.ts'
import type { WaybillRepository } from '../../waybills/waybillRepository.ts'

type Props = { repository: TransportationRepository; waybills: WaybillRepository; drivers: DriverRepository; vehicles: VehicleRepository }

export function TransportationFormPage(props: Props) {
  const { id } = useParams()
  return <TransportationForm key={id ?? 'new'} id={id} {...props} />
}

function TransportationForm({ id, repository, waybills, drivers, vehicles }: Props & { id?: string }) {
  const navigate = useNavigate()
  const [initial] = useState(() => {
    try {
      const item = id ? repository.list().find((item) => item.id === Number(id)) : emptyFields
      const options = waybills.list().map(({ id, number }) => ({ id, number }))
      return { item, options, drivers: drivers.list(), vehicles: vehicles.list(), error: item ? '' : 'Рейс не найден.' }
    } catch {
      return { item: undefined, options: [], drivers: [], vehicles: [], error: 'Не удалось загрузить данные рейса.' }
    }
  })
  const [form, setForm] = useState(initial.item ?? emptyFields)
  const [rows, setRows] = useState(() => form.waybillIds.map((id) => ({ key: id, waybillId: id })))
  const selectedIds = new Set(rows.map((row) => row.waybillId))
  const [error, setError] = useState(initial.error)

  function directorySelect(name: 'driver' | 'vehicle') {
    const isDriver = name === 'driver'
    const options = isDriver ? initial.drivers : initial.vehicles
    const idField = isDriver ? 'driverId' : 'vehicleId'
    const selected = form[idField]
    return (
      <>
        <select id={name} name={idField} value={selected ?? (form[name] ? 'legacy' : '')}
          onChange={(event) => {
            const entry = options.find((entry) => entry.id === event.target.value)
            setForm({ ...form, [idField]: entry?.id, [name]: entry?.name ?? '' })
          }}>
          <option value="">{isDriver ? 'Выберите водителя' : 'Выберите автомобиль'}</option>
          {form[name] && !options.some((entry) => entry.id === selected) &&
            <option value={selected ?? 'legacy'}>{form[name]}</option>}
          {options.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
        </select>
        {options.length === 0 && <> <Link to={isDriver ? '/drivers/new' : '/vehicles/new'}>
          {isDriver ? 'Добавить водителя' : 'Добавить автомобиль'}
        </Link></>}
      </>
    )
  }

  function save() {
    const driver = initial.drivers.find((entry) => entry.id === form.driverId)?.name ?? form.driver
    const vehicle = initial.vehicles.find((entry) => entry.id === form.vehicleId)?.name ?? form.vehicle
    const trip = { ...form, driver, vehicle, waybillIds: rows.map((row) => row.waybillId) }
    try {
      if (id) {
        repository.update({ ...trip, id: Number(id) })
      } else {
        repository.create(trip)
      }
      navigate('/trips')
    } catch {
      setError('Не удалось сохранить рейс.')
    }
  }

  return (
    <main>
      <h1>{id ? 'Редактирование рейса' : 'Создание рейса'}</h1>
      {error && <p role="alert">{error}</p>}
      {initial.item && (
        <form onSubmit={(event) => { event.preventDefault(); save() }}>
          {Object.entries({
            'Транспорт и маршрут': ['vehicle', 'driver', 'distance'],
            'Вес груза': ['loadingWeight', 'unloadingWeight'],
          } as const).map(([title, names]) => (
            <fieldset key={title}>
              <legend>{title}</legend>
              {names.map((name) => (
                <p key={name}>
                  <label htmlFor={name}>{fields[name]}</label><br />
                  {name === 'driver' || name === 'vehicle' ? directorySelect(name) : (
                    <input id={name} name={name} value={form[name]}
                      onChange={(event) => setForm({ ...form, [name]: event.target.value })} />
                  )}
                </p>
              ))}
            </fieldset>
          ))}
          <h2>Накладные рейса</h2>
          <table>
            <thead><tr><th scope="col">Накладная</th><th scope="col">Действия</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <td>
                    <select name="waybillIds" aria-label="Накладная" required value={row.waybillId}
                      onChange={(event) => setRows(rows.map((entry) => entry.key === row.key
                        ? { ...entry, waybillId: event.target.value } : entry))}>
                      <option value="">Выберите накладную</option>
                      {row.waybillId && !initial.options.some((bill) => bill.id === row.waybillId) &&
                        <option value={row.waybillId}>Удалённая накладная</option>}
                      {initial.options.map((bill) => (
                        <option key={bill.id} value={bill.id} disabled={bill.id !== row.waybillId && selectedIds.has(bill.id)}>
                          {bill.number}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td><button type="button" onClick={() => setRows(rows.filter((entry) => entry.key !== row.key))}>Удалить строку</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {initial.options.length ? (
            <button type="button" disabled={selectedIds.has('') || initial.options.every((bill) => selectedIds.has(bill.id))}
              onClick={() => setRows([...rows, { key: crypto.randomUUID(), waybillId: '' }])}>
              Добавить строку
            </button>
          ) : <p>В справочнике пока нет накладных. <Link to="/waybills/new">Создать накладную</Link></p>}
          <p><button type="submit">{id ? 'Сохранить' : 'Создать рейс'}</button></p>
        </form>
      )}
      <Link to="/trips">Вернуться к рейсам</Link>
    </main>
  )
}
