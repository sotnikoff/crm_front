import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { CounterpartyRepository } from './counterpartyRepository.ts'

export function CounterpartyFormPage({ repository }: { repository: CounterpartyRepository }) {
  const { id } = useParams()
  return <CounterpartyForm key={id ?? 'new'} id={id} repository={repository} />
}

function CounterpartyForm({ repository, id }: { repository: CounterpartyRepository; id?: string }) {
  const navigate = useNavigate()
  const [initial] = useState(() => {
    if (!id) return { name: '', error: '' }
    try {
      const item = repository.list().find((entry) => entry.id === id)
      return { name: item?.name, error: item ? '' : 'Контрагент не найден.' }
    } catch {
      return { error: 'Не удалось загрузить контрагента.' }
    }
  })
  const [error, setError] = useState(initial.error)

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('name') ?? '').trim()
    if (!name) {
      setError('Введите наименование контрагента.')
      return
    }
    try {
      repository.save(id ?? null, name)
      navigate('/counterparties')
    } catch {
      setError('Не удалось сохранить контрагента.')
    }
  }

  return (
    <main>
      <h1>{id ? 'Редактирование контрагента' : 'Добавление контрагента'}</h1>
      {error && <p role="alert">{error}</p>}
      {!initial.error && (
        <form onSubmit={save}>
          <p>
            <label htmlFor="name">Наименование</label><br />
            <input id="name" name="name" size={30} required defaultValue={initial.name} />
          </p>
          <p><button type="submit">{id ? 'Сохранить' : 'Добавить контрагента'}</button></p>
        </form>
      )}
      <Link to="/counterparties">Вернуться к справочнику</Link>
    </main>
  )
}
