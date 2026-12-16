import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { directories, readAddressBook, type AddressBookProps } from './addressBook.ts'

export function AddressBookFormPage(props: AddressBookProps) {
  const { id } = useParams()
  return <AddressBookForm key={`${props.kind}/${id ?? 'new'}`} id={id} {...props} />
}

function AddressBookForm({ id, ...props }: AddressBookProps & { id?: string }) {
  const { kind, addresses, counterparties } = props
  const directory = directories[kind]
  const related = directories[directory.related]
  const navigate = useNavigate()
  const [initial] = useState(() => {
    try {
      const { items, options } = readAddressBook(props)
      const item = items.find((entry) => entry.id === id)
      return { item, options, error: id && !item ? directory.missing : '' }
    } catch {
      return { item: undefined, options: [], error: 'Не удалось загрузить справочник.' }
    }
  })
  const [error, setError] = useState(initial.error)
  const [selected, setSelected] = useState(initial.item?.relatedIds ?? [])

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('name') ?? '').trim()
    if (!name) {
      setError(directory.required)
      return
    }
    try {
      if (kind === 'addresses') {
        addresses.save(id ?? null, { name, counterpartyIds: selected })
      } else {
        counterparties.save(id ?? null, name, selected)
      }
      navigate(`/${kind}`)
    } catch {
      setError('Не удалось сохранить запись.')
    }
  }

  return (
    <main>
      <h1>{id ? directory.editTitle : directory.createTitle}</h1>
      {error && <p role="alert">{error}</p>}
      {!initial.error && (
        <form onSubmit={save}>
          <p>
            <label htmlFor="name">{directory.field}</label><br />
            <input id="name" name="name" size={kind === 'addresses' ? 45 : 30} required defaultValue={initial.item?.name} />
          </p>
          <fieldset>
            <legend>{related.title}</legend>
            {selected.map((value, index) => (
              <p key={index}>
                <select aria-label={kind === 'addresses' ? 'Контрагент' : 'Адрес'} required value={value}
                  onChange={(event) => setSelected(selected.with(index, event.target.value))}>
                  <option value="">{kind === 'addresses' ? 'Выберите контрагента' : 'Выберите адрес'}</option>
                  {initial.options.map((option) => (
                    <option key={option.id} value={option.id} disabled={option.id !== value && selected.includes(option.id)}>
                      {option.name}
                    </option>
                  ))}
                </select>{' '}
                <button type="button" onClick={() => setSelected(selected.filter((_, i) => i !== index))}>
                  Удалить строку
                </button>
              </p>
            ))}
            {initial.options.length ? (
              <button type="button" disabled={selected.includes('') || selected.length === initial.options.length}
                onClick={() => setSelected([...selected, ''])}>
                Добавить строку
              </button>
            ) : <Link to={`/${directory.related}/new`}>{related.add}</Link>}
          </fieldset>
          <p><button type="submit">{id ? 'Сохранить' : directory.add}</button></p>
        </form>
      )}
      <Link to={`/${kind}`}>Вернуться к справочнику</Link>
    </main>
  )
}
