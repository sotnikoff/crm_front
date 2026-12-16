import { useState } from 'react'
import type { Address } from '../addresses/addressRepository.ts'
import type { Counterparty } from '../counterparties/counterpartyRepository.ts'
import { deliveryFields, type Waybill } from './waybillRepository.ts'

type Props = {
  role: 'consignor' | 'consignee'
  item?: Waybill
  counterparties: Counterparty[]
  addresses: Address[]
}

export function DeliverySection({ role, item, counterparties, addresses }: Props) {
  const loading = role === 'consignor'
  const address = loading ? 'loadingAddress' : 'unloadingAddress'
  const savedParty = item?.[`${role}Id`] ?? (item?.[role] ? 'legacy' : '')
  const savedAddress = item?.[`${address}Id`] ?? (item?.[address] ? 'legacy' : '')
  const [partyId, setPartyId] = useState(savedParty)
  const [addressId, setAddressId] = useState(savedAddress)
  const [onlyLinked, setOnlyLinked] = useState(() =>
    !savedAddress || addresses.some((entry) => entry.id === savedAddress && entry.counterpartyIds.includes(savedParty))
  )
  const canFilter = counterparties.some((entry) => entry.id === partyId)
  const filtered = canFilter && onlyLinked
  const options = filtered ? addresses.filter((entry) => entry.counterpartyIds.includes(partyId)) : addresses

  function updateFilter(nextParty: string, enabled: boolean) {
    setPartyId(nextParty)
    setOnlyLinked(enabled)
    if (enabled && counterparties.some((entry) => entry.id === nextParty) &&
      !addresses.some((entry) => entry.id === addressId && entry.counterpartyIds.includes(nextParty))) {
      setAddressId('')
    }
  }

  return (
    <fieldset>
      <legend>{loading ? 'Погрузка' : 'Разгрузка'}</legend>
      <p>
        <label htmlFor={role}>{deliveryFields[role]}</label><br />
        <select id={role} name={`${role}Id`} value={partyId}
          onChange={(event) => updateFilter(event.target.value, onlyLinked)}>
          <option value="">Выберите контрагента</option>
          {savedParty && !counterparties.some((entry) => entry.id === savedParty) && (
            <option value={savedParty}>{item?.[role] || 'Удалённый контрагент'}</option>
          )}
          {counterparties.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
        </select>
      </p>
      <p>
        <label htmlFor={address}>{deliveryFields[address]}</label><br />
        <select id={address} name={`${address}Id`} value={addressId}
          onChange={(event) => setAddressId(event.target.value)}>
          <option value="">{filtered && !options.length ? 'Нет связанных адресов' : 'Выберите адрес'}</option>
          {!filtered && savedAddress && !addresses.some((entry) => entry.id === savedAddress) && (
            <option value={savedAddress}>{item?.[address] || 'Удалённый адрес'}</option>
          )}
          {options.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
        </select>
        {canFilter && (
          <label>
            <input type="checkbox" checked={onlyLinked} onChange={(event) => updateFilter(partyId, event.target.checked)} />
            {loading ? 'Только адреса грузоотправителя' : 'Только адреса грузополучателя'}
          </label>
        )}
      </p>
    </fieldset>
  )
}
