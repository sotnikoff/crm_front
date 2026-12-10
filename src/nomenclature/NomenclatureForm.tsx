import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { NomenclatureItem, NomenclatureRepository } from './nomenclatureRepository.ts'

function NomenclatureForm({ repository, item }: {
  repository: NomenclatureRepository
  item?: NomenclatureItem
}) {
  const navigate = useNavigate()
  const [name, setName] = useState(item?.name ?? '')
  const [error, setError] = useState('')

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Введите наименование.')
      return
    }
    try {
      repository.save(item?.id ?? null, trimmed)
      navigate('/nomenclature')
    } catch {
      setError('Не удалось сохранить позицию.')
    }
  }

  return (
    <form onSubmit={save}>
      {error && <p role="alert">{error}</p>}
      <p>
        <label htmlFor="name">Наименование</label><br />
        <input id="name" name="name" size={30} required value={name} onChange={(event) => setName(event.target.value)} />
      </p>
      <p><button type="submit">{item ? 'Сохранить' : 'Создать позицию'}</button></p>
    </form>
  )
}

export function NomenclatureFormPage({ repository }: { repository: NomenclatureRepository }) {
  const { id } = useParams()
  let item: NomenclatureItem | undefined
  let error = ''
  if (id) {
    try {
      item = repository.list().find((entry) => entry.id === id)
      if (!item) error = 'Позиция не найдена.'
    } catch {
      error = 'Не удалось загрузить позицию.'
    }
  }
  return (
    <main>
      <h1>{id ? 'Редактирование номенклатуры' : 'Создание номенклатуры'}</h1>
      {error ? <p role="alert">{error}</p> : <NomenclatureForm key={id ?? 'new'} repository={repository} item={item} />}
      <Link to="/nomenclature">Вернуться к справочнику</Link>
    </main>
  )
}
