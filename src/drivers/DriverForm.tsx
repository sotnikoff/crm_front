import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { Driver, DriverRepository } from './driverRepository.ts'

function DriverForm({ repository, item }: {
  repository: DriverRepository
  item?: Driver
}) {
  const navigate = useNavigate()
  const [name, setName] = useState(item?.name ?? '')
  const [error, setError] = useState('')

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Введите ФИО водителя.')
      return
    }
    try {
      repository.save(item?.id ?? null, trimmed)
      navigate('/drivers')
    } catch {
      setError('Не удалось сохранить водителя.')
    }
  }

  return (
    <form onSubmit={save}>
      {error && <p role="alert">{error}</p>}
      <p>
        <label htmlFor="name">ФИО</label><br />
        <input id="name" name="name" size={30} required value={name} onChange={(event) => setName(event.target.value)} />
      </p>
      <p><button type="submit">{item ? 'Сохранить' : 'Добавить водителя'}</button></p>
    </form>
  )
}

export function DriverFormPage({ repository }: { repository: DriverRepository }) {
  const { id } = useParams()
  let item: Driver | undefined
  let error = ''
  if (id) {
    try {
      item = repository.list().find((entry) => entry.id === id)
      if (!item) error = 'Водитель не найден.'
    } catch {
      error = 'Не удалось загрузить водителя.'
    }
  }
  return (
    <main>
      <h1>{id ? 'Редактирование водителя' : 'Добавление водителя'}</h1>
      {error ? <p role="alert">{error}</p> : <DriverForm key={id ?? 'new'} repository={repository} item={item} />}
      <Link to="/drivers">Вернуться к справочнику</Link>
    </main>
  )
}
