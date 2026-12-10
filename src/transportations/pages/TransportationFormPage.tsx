import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { emptyFields, fieldNames, fields } from './fields.ts'
import type { TransportationRepository } from '../repositories/transportationRepository.ts'

export function TransportationFormPage({ repository }: { repository: TransportationRepository }) {
  const { id } = useParams()
  return <TransportationForm key={id ?? 'new'} id={id} repository={repository} />
}

function TransportationForm({ id, repository }: { id?: string; repository: TransportationRepository }) {
  const navigate = useNavigate()
  const [initial] = useState(() => {
    try {
      const item = id ? repository.list().find((item) => item.id === id) : emptyFields
      return { item, error: item ? '' : 'Рейс не найден.' }
    } catch {
      return { item: undefined, error: 'Не удалось загрузить рейс.' }
    }
  })
  const [form, setForm] = useState(initial.item ?? emptyFields)
  const [error, setError] = useState(initial.error)

  function save() {
    try {
      if (id) {
        repository.update({ ...form, id })
      } else {
        repository.create({ ...form, id: crypto.randomUUID() })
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
          <table>
            <tbody>
              {fieldNames.map((name) => (
                <tr key={name}>
                  <th scope="row"><label htmlFor={name}>{fields[name]}</label></th>
                  <td>
                    <input
                      id={name}
                      name={name}
                      type="text"
                      value={form[name]}
                      onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="submit">{id ? 'Сохранить' : 'Создать'}</button>
        </form>
      )}
      <Link to="/trips">Вернуться к рейсам</Link>
    </main>
  )
}
