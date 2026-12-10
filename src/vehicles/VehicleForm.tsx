import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { Vehicle, VehicleRepository } from './vehicleRepository.ts'

function VehicleForm({ repository, item }: {
  repository: VehicleRepository
  item?: Vehicle
}) {
  const navigate = useNavigate()
  const [name, setName] = useState(item?.name ?? '')
  const [error, setError] = useState('')

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Введите госномер автомобиля.')
      return
    }
    try {
      repository.save(item?.id ?? null, trimmed)
      navigate('/vehicles')
    } catch {
      setError('Не удалось сохранить автомобиль.')
    }
  }

  return (
    <form onSubmit={save}>
      {error && <p role="alert">{error}</p>}
      <p>
        <label htmlFor="name">Госномер</label><br />
        <input id="name" name="name" size={30} required value={name} onChange={(event) => setName(event.target.value)} />
      </p>
      <p><button type="submit">{item ? 'Сохранить' : 'Добавить автомобиль'}</button></p>
    </form>
  )
}

export function VehicleFormPage({ repository }: { repository: VehicleRepository }) {
  const { id } = useParams()
  let item: Vehicle | undefined
  let error = ''
  if (id) {
    try {
      item = repository.list().find((entry) => entry.id === id)
      if (!item) error = 'Автомобиль не найден.'
    } catch {
      error = 'Не удалось загрузить автомобиль.'
    }
  }
  return (
    <main>
      <h1>{id ? 'Редактирование автомобиля' : 'Добавление автомобиля'}</h1>
      {error ? <p role="alert">{error}</p> : <VehicleForm key={id ?? 'new'} repository={repository} item={item} />}
      <Link to="/vehicles">Вернуться к справочнику</Link>
    </main>
  )
}
