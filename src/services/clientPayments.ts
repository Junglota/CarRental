import { apiFetch } from './api'

export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded'
export type ApprovalStatus = 'NoAplica' | 'Pendiente' | 'Aprobada' | 'Rechazada'
export type RentalStatus = 'Reserved' | 'Active' | 'Returned' | 'Cancelled'

export type ClientPaymentCard = {
  cardNumber: string | null
  cardHolder: string | null
  expiration: string | null
}

export type RentalPayment = {
  id: number
  rentalId: number
  amount: number
  paymentDate: string
  method: string
  reference: string | null
  status: PaymentStatus
  rental?: {
    rentalNumber: string
    vehicle?: {
      description: string
      brand?: { description: string }
      vehicleModel?: { description: string }
    }
  }
}

export type RentalPaymentSummary = {
  id: number
  amount: number
  status: PaymentStatus
}

export function hasCard(card: ClientPaymentCard | null) {
  return Boolean(card?.cardNumber && card.cardHolder && card.expiration)
}

export function maskedCardNumber(cardNumber?: string | null) {
  if (!cardNumber) return ''
  const digits = cardNumber.replace(/\D/g, '')
  return digits.slice(-4)
}

export function isRentalPaid(payments: RentalPaymentSummary[] = []) {
  return payments.some((payment) => payment.status === 'Paid')
}

export function rentalTotal(rental: { dailyAmount: number; days: number }) {
  return Number(rental.dailyAmount ?? 0) * Number(rental.days ?? 0)
}

export async function getClientCard() {
  return apiFetch<ClientPaymentCard>('/api/payments/customer/card')
}

export async function saveClientCard(card: Required<ClientPaymentCard>) {
  return apiFetch<void>('/api/payments/customer/card', {
    method: 'PUT',
    body: JSON.stringify(card),
    skipJson: true,
  })
}

export async function deleteClientCard() {
  return apiFetch<void>('/api/payments/customer/card', {
    method: 'DELETE',
    skipJson: true,
  })
}

export async function getClientPaymentHistory() {
  return apiFetch<RentalPayment[]>('/api/payments/customer/history')
}

export async function payRental(rentalId: number) {
  return apiFetch<RentalPayment>(`/api/payments/customer/pay-rental/${rentalId}`, {
    method: 'POST',
  })
}

export async function cancelRental(rentalId: number) {
  return apiFetch<void>(`/api/rentals/customer/${rentalId}/cancel`, {
    method: 'POST',
    skipJson: true,
  })
}
