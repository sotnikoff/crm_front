import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { Counterparty, CounterpartyRepository } from '../counterparties/counterpartyRepository.ts'
import type { NomenclatureItem, NomenclatureRepository } from '../nomenclature/nomenclatureRepository.ts'
import { deliveryFields, type Waybill, type WaybillRepository } from './waybillRepository.ts'

type PartyRole = 'consignor' | 'consignee'

function WaybillForm({ repository, item, options, counterparties }: {
  repository: WaybillRepository
  item?: Waybill
  options: NomenclatureItem[]
  counterparties: Counterparty[]
}) {
  const navigate = useNavigate()
  const [number, setNumber] = useState(item?.number ?? '')
  const [rows, setRows] = useState(() => (item?.lines ?? []).map((line, i) => ({ ...line, key: String(i) })))
  const [error, setError] = useState('')

  function counterpartySelect(role: PartyRole) {
    const savedId = item?.[`${role}Id`]
    const savedName = item?.[role]
    const value = savedId ?? (savedName ? 'legacy' : '')
    return (
      <select id={role} name={`${role}Id`} defaultValue={value}>
        <option value="">Выберите контрагента</option>
        {value && !counterparties.some((entry) => entry.id === savedId) && (
          <option value={value}>{savedName || 'Удалённый контрагент'}</option>
        )}
        {counterparties.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
      </select>
    )
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = number.trim()
    if (!trimmed) {
      setError('Введите номер накладной.')
      return
    }
    const data = new FormData(event.currentTarget)
    function selectedParty(role: PartyRole) {
      const id = data.get(`${role}Id`)
      if (!id) return
      return counterparties.find((entry) => entry.id === id) ?? {
        id: item?.[`${role}Id`],
        name: item?.[role],
      }
    }

    const quantities = data.getAll('quantity')
    const lines = data.getAll('nomenclatureId').map((id, i) => ({
      nomenclatureId: String(id), quantity: Number(quantities[i]),
    }))
    if (lines.some((line) => !(line.quantity > 0))) {
      setError('Количество должно быть больше нуля.')
      return
    }
    try {
      const consignor = selectedParty('consignor')
      const consignee = selectedParty('consignee')
      repository.save(item?.id ?? null, {
        number: trimmed,
        loadingAddress: String(data.get('loadingAddress') ?? '').trim(),
        unloadingAddress: String(data.get('unloadingAddress') ?? '').trim(),
        consignorId: consignor?.id,
        consignor: consignor?.name ?? '',
        consigneeId: consignee?.id,
        consignee: consignee?.name ?? '',
        lines,
      })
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
      {counterparties.length === 0 && (
        <p>Справочник контрагентов пуст. <Link to="/counterparties/new">Добавить контрагента</Link></p>
      )}
      {Object.entries({
        'Погрузка': ['consignor', 'loadingAddress'],
        'Разгрузка': ['consignee', 'unloadingAddress'],
      } as const).map(([title, keys]) => (
        <fieldset key={title}>
          <legend>{title}</legend>
          {keys.map((key) => (
            <p key={key}>
              <label htmlFor={key}>{deliveryFields[key]}</label><br />
              {key === 'consignor' || key === 'consignee' ? counterpartySelect(key) : (
                <input id={key} name={key} size={30} defaultValue={item?.[key] ?? ''} />
              )}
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

export function WaybillFormPage({ repository, nomenclature, counterparties }: {
  repository: WaybillRepository
  nomenclature: NomenclatureRepository
  counterparties: CounterpartyRepository
}) {
  const { id } = useParams()
  let item: Waybill | undefined
  let options: NomenclatureItem[] = []
  let parties: Counterparty[] = []
  let error = ''
  try {
    options = nomenclature.list()
    parties = counterparties.list()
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
      {error ? <p role="alert">{error}</p> : (
        <WaybillForm key={id ?? 'new'} repository={repository} item={item} options={options} counterparties={parties} />
      )}
      <Link to="/waybills">Вернуться к справочнику</Link>
    </main>
  )
}
