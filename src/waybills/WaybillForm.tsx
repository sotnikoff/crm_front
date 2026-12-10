import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { NomenclatureItem, NomenclatureRepository } from '../nomenclature/nomenclatureRepository.ts'
import { deliveryFields, deliveryKeys, type Waybill, type WaybillRepository } from './waybillRepository.ts'

function WaybillForm({ repository, item, options }: {
  repository: WaybillRepository
  item?: Waybill
  options: NomenclatureItem[]
}) {
  const navigate = useNavigate()
  const [number, setNumber] = useState(item?.number ?? '')
  const [rows, setRows] = useState(() => (item?.lines ?? []).map((line, i) => ({ ...line, key: String(i) })))
  const [error, setError] = useState('')

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = number.trim()
    if (!trimmed) {
      setError('Введите номер накладной.')
      return
    }
    const data = new FormData(event.currentTarget)
    const quantities = data.getAll('quantity')
    const lines = data.getAll('nomenclatureId').map((id, i) => ({
      nomenclatureId: String(id), quantity: Number(quantities[i]),
    }))
    if (lines.some((line) => !(line.quantity > 0))) {
      setError('Количество должно быть больше нуля.')
      return
    }
    try {
      const delivery = Object.fromEntries(deliveryKeys.map((key) => [key, String(data.get(key) ?? '').trim()]))
      repository.save(item?.id ?? null, { number: trimmed, ...delivery, lines })
      navigate('/waybills')
    } catch {
      setError('Не удалось сохранить накладную.')
    }
  }

  return (
    <form onSubmit={save}>
      {error && <p role="alert">{error}</p>}
      <p>
        <label htmlFor="number">Номер накладной</label><br />
        <input id="number" name="number" required value={number} onChange={(event) => setNumber(event.target.value)} />
      </p>
      {Object.entries({
        'Погрузка': ['consignor', 'loadingAddress'],
        'Разгрузка': ['consignee', 'unloadingAddress'],
      } as const).map(([title, keys]) => (
        <fieldset key={title}>
          <legend>{title}</legend>
          {keys.map((key) => (
            <p key={key}>
              <label htmlFor={key}>{deliveryFields[key]}</label><br />
              <input id={key} name={key} size={30} defaultValue={item?.[key] ?? ''} />
            </p>
          ))}
        </fieldset>
      ))}
      <h2>Состав накладной</h2>
      <table>
        <thead><tr><th>Номенклатура</th><th>Количество</th><th>Действия</th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td>
                <select name="nomenclatureId" aria-label="Номенклатура" required defaultValue={row.nomenclatureId}>
                  <option value="">Выберите позицию</option>
                  {row.nomenclatureId && !options.some((entry) => entry.id === row.nomenclatureId) &&
                    <option value={row.nomenclatureId}>Удалённая позиция</option>}
                  {options.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
                </select>
              </td>
              <td><input type="number" name="quantity" aria-label="Количество" required min="0" step="any" defaultValue={row.quantity} /></td>
              <td><button type="button" onClick={() => setRows(rows.filter((entry) => entry.key !== row.key))}>Удалить строку</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {options.length ? (
        <button type="button" onClick={() => setRows([...rows, { key: crypto.randomUUID(), nomenclatureId: '', quantity: 1 }])}>
          Добавить строку
        </button>
      ) : <p>Справочник номенклатуры пуст. <Link to="/nomenclature/new">Создать позицию</Link></p>}
      <p><button type="submit">{item ? 'Сохранить' : 'Создать накладную'}</button></p>
    </form>
  )
}

export function WaybillFormPage({ repository, nomenclature }: { repository: WaybillRepository; nomenclature: NomenclatureRepository }) {
  const { id } = useParams()
  let item: Waybill | undefined
  let options: NomenclatureItem[] = []
  let error = ''
  try {
    options = nomenclature.list()
    if (id) {
      item = repository.list().find((entry) => entry.id === id)
      if (!item) error = 'Накладная не найдена.'
    }
  } catch {
    error = 'Не удалось загрузить данные накладной.'
  }
  return (
    <main>
      <h1>{id ? 'Редактирование накладной' : 'Создание накладной'}</h1>
      {error ? <p role="alert">{error}</p> : <WaybillForm key={id ?? 'new'} repository={repository} item={item} options={options} />}
      <Link to="/waybills">Вернуться к справочнику</Link>
    </main>
  )
}
