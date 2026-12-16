import type { AddressRepository } from './addressRepository.ts'
import type { CounterpartyRepository } from '../counterparties/counterpartyRepository.ts'

export type AddressBookProps = {
  kind: 'addresses' | 'counterparties'
  addresses: AddressRepository
  counterparties: CounterpartyRepository
}

export const directories = {
  addresses: {
    title: 'Адреса загрузки-погрузки',
    field: 'Адрес',
    add: 'Добавить адрес',
    createTitle: 'Добавление адреса',
    editTitle: 'Редактирование адреса',
    missing: 'Адрес не найден.',
    required: 'Введите адрес.',
    related: 'counterparties',
  },
  counterparties: {
    title: 'Контрагенты',
    field: 'Наименование',
    add: 'Добавить контрагента',
    createTitle: 'Добавление контрагента',
    editTitle: 'Редактирование контрагента',
    missing: 'Контрагент не найден.',
    required: 'Введите наименование контрагента.',
    related: 'addresses',
  },
} as const

export function readAddressBook({ kind, addresses, counterparties }: AddressBookProps) {
  const places = addresses.list()
  const parties = counterparties.list()
  if (kind === 'addresses') {
    return {
      items: places.map(({ id, name, counterpartyIds }) => ({ id, name, relatedIds: counterpartyIds })),
      options: parties,
    }
  }

  const addressIds = new Map(parties.map((party) => [party.id, [] as string[]]))
  for (const address of places) {
    for (const id of address.counterpartyIds) addressIds.get(id)?.push(address.id)
  }
  return {
    items: parties.map(({ id, name }) => ({ id, name, relatedIds: addressIds.get(id) ?? [] })),
    options: places,
  }
}
