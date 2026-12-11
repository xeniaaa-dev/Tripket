import { useEffect, useState, type ReactNode } from 'react'
import caretDown from '../../assets/figma/step-review/caret-down.svg'
import line10 from '../../assets/figma/step-review/line-10.svg'
import philippines from '../../assets/figma/step-review/philippines.png'
import infoNote from '../../assets/figma/confirmation/info-note.svg'
import tick01 from '../../assets/figma/step-review/tick-01.svg'
import type { PassengerDetail, VehicleDetail } from '../../booking/BookingContext'
import { useAuth } from '../../auth/AuthContext'
import { useProtoFlags, type ProtoFlags } from '../../proto/flags'
import { Link } from 'react-router'
import type { ShippingLine } from '../../data/departures'
import { POLICY } from '../../data/policy'
import { IconRow, RowCard } from '../confirmation/IconRows'
import BottomSheet from '../step-details/BottomSheet'
import ScheduleSheet from '../schedule/ScheduleSheet'
import { peso, pesoTotal, SERVICE_FEE, type Trip } from '../../data/step-review'
import { CardIcon, MailIcon, RouteIcon, UserIcon, VanIcon } from './icons'

/** Section title row: 16px icon + 13px medium label (Trip details / Payment method / Contact details) */
function SectionTitle({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-[19.492px] w-full items-center gap-[7.992px]">
      {icon}
      <p className="text-[13px] leading-[19.5px] font-medium whitespace-nowrap text-text-secondary">{children}</p>
    </div>
  )
}

/** red asterisk for a required field */
const Req = () => (
  <span aria-hidden className="text-[#ff383c]">
    {' '}*
  </span>
)

/** List header: "Passengers (3)" / "Vehicles (1)" in #8e8e93 */
function ListTitle({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-[20.993px] items-center gap-[7.992px]">
      {icon}
      <p className="text-[13px] leading-[19.5px] font-medium whitespace-nowrap text-[#8e8e93]">{children}</p>
    </div>
  )
}

/** grey pill: "Regular", "SUV / Pickup" */
export const GreyChip = ({ children }: { children: ReactNode }) => (
  <span className="rounded-[20.593px] bg-[#ececec] px-[8px] py-[2px] text-[11px] leading-[16.5px] font-semibold whitespace-nowrap text-[#8e8e93]">{children}</span>
)

// Figma: "Section" Trip details (node 12348:751)
export function TripDetails({ trip }: { trip: Trip }) {
  return (
    <section className="flex flex-col gap-[4px]">
      <SectionTitle icon={<RouteIcon />}>Trip details</SectionTitle>
      <div className="min-h-[32px] w-full">
        <p className="text-[24px] leading-[27px] font-bold text-[#1c1917]">
          {`${trip.departTime} `}
          <span className="text-[20px] font-medium">→</span>{' '}
          <span className="text-[20px] font-medium text-[#5e5d5f]">{`${trip.arriveTime} `}</span>
          <span className="text-[12px] font-normal text-[#5e5d5f]">({trip.duration})</span>
        </p>
      </div>
      <p className="text-[16px] leading-[24px] text-text-secondary">
        {trip.vessel} · {trip.vesselType}
      </p>
    </section>
  )
}

// Figma: Passengers "Section" (node 12348:958)
export function PassengersSection({ passengers }: { passengers: PassengerDetail[] }) {
  return (
    <section className="flex w-full flex-col gap-[7.992px]">
      <ListTitle icon={<UserIcon />}>Passengers ({passengers.length})</ListTitle>
      {passengers.map((p) => (
        <div key={p.id} className="min-h-[54px] w-full overflow-clip rounded-[8.237px] border-[0.5px] border-[#b4b4b4] bg-white pt-[4px]">
          <div className="flex flex-col justify-center gap-[2px] px-[8.237px] pb-[6.178px]">
            <div className="flex items-center justify-between">
              <p className="text-[14.415px] leading-[17px] whitespace-nowrap text-[#1c1917]">{p.fullName}</p>
              {p.fare === null ? (
                <span className="rounded-[20.593px] bg-[#d7ffe1] px-[8.237px] py-[2.059px] text-[11px] leading-[16.5px] font-semibold text-[#34c759]">Free</span>
              ) : (
                <p className="text-right text-[14px] leading-[21px] text-black">{peso(p.fare)}</p>
              )}
            </div>
            <div className="flex items-center gap-[4px]">
              <GreyChip>{p.fareType}</GreyChip>
              <span className="rounded-[20.593px] bg-[#fff7ed] px-[8.237px] py-[2.059px] text-[11px] leading-[16.5px] font-semibold whitespace-nowrap text-[#f97316]">{p.cabin}</span>
            </div>
          </div>
        </div>
      ))}
    </section>
  )
}

// Figma: Vehicles "Section" (node 12348:1012)
export function VehiclesSection({ vehicles }: { vehicles: VehicleDetail[] }) {
  return (
    <section className="flex w-full flex-col gap-[7.992px] py-[8px]">
      <ListTitle icon={<VanIcon />}>Vehicles ({vehicles.length})</ListTitle>
      {vehicles.map((v) => (
        <div key={v.id} className="min-h-[66px] w-full overflow-clip rounded-[8px] border-[0.5px] border-[#c7c7cc] p-[8px]">
          <div className="flex flex-col items-start gap-[2px]">
            <div className="flex w-full items-center justify-between pb-[6px] pl-[8px]">
              <p className="text-[14px] whitespace-nowrap text-[#1c1917]">
                <span className="font-bold">{v.plate} </span>
                {v.model}
              </p>
              <p className="text-right text-[14px] leading-[21px] text-black">{peso(v.fare)}</p>
            </div>
            <GreyChip>{v.type}</GreyChip>
          </div>
        </div>
      ))}
    </section>
  )
}

/** Subtotal / Service Fee / Total rows (shared with the confirmation screen and the ticket).
 *  `large` = Review & pay (user's design): "Service fee", "Voucher · CODE", bigger Total; `amount` / `below` let it animate the total and add the voucher line. */
export type PriceProps = { subtotal: number; serviceFee: number; total: number; discount?: number; voucher?: string }
export function PriceRows({ subtotal, serviceFee, total, discount = 0, voucher, totalLabel, large, amount, below }: PriceProps & { totalLabel: string; large?: boolean; amount?: ReactNode; below?: ReactNode }) {
  const row = large ? 'flex w-full items-center justify-between text-[15px] leading-[27px] whitespace-nowrap' : 'flex w-full items-center justify-between text-[14px] leading-[21px] whitespace-nowrap'
  return (
    <>
      <div className={row}>
        <p className="text-[#3c3c43]">Subtotal</p>
        <p className="text-black">{peso(subtotal)}</p>
      </div>
      {discount > 0 && !large && (
        <div className={row}>
          <p className="text-[#3c3c43]">
            Voucher <span className="text-[12px] font-semibold tracking-[0.4px] text-[#16a34a]">{voucher}</span>
          </p>
          <p className="font-semibold text-[#16a34a]">−{peso(discount)}</p>
        </div>
      )}
      <div className={row}>
        <p className="text-[#3c3c43]">
          {large ? 'Service fee' : 'Service Fee'}
          {serviceFee === 0 && voucher && <span className="ml-[4px] text-[12px] font-semibold tracking-[0.4px] text-[#16a34a]">{voucher}</span>}
        </p>
        {serviceFee === 0 ? (
          <p className="flex items-center gap-[6px]">
            <s className="text-[#a1a1a1]">{peso(SERVICE_FEE)}</s>
            <span className="font-semibold text-[#16a34a]">Free</span>
          </p>
        ) : (
          <p className="text-black">{peso(serviceFee)}</p>
        )}
      </div>
      {discount > 0 && large && (
        <div className={`${row} animate-[row-in_420ms_cubic-bezier(.22,1,.36,1)_both] overflow-hidden`}>
          <p className="text-[#3c3c43]">Voucher · {voucher}</p>
          <p className="font-semibold text-[#16a34a]">−{peso(discount)}</p>
        </div>
      )}
      {large ? (
        <div className="mt-[4px] flex w-full flex-col border-t border-[#ececec] pt-[18px]">
          <div className="flex items-center justify-between whitespace-nowrap">
            <p className="text-[20px] leading-[28px] font-bold text-[#1c1917]">{totalLabel}</p>
            {amount ?? <p className="text-[28px] leading-[34px] font-extrabold tracking-[-0.5px] text-[#ea580c]">{pesoTotal(total)}</p>}
          </div>
          {below}
        </div>
      ) : (
        <div className="flex h-[53.084px] w-full items-center justify-between border-t-[0.5px] border-border-default pt-[0.5px] whitespace-nowrap">
          <p className="text-[16px] leading-[24px] font-bold text-text-primary">{totalLabel}</p>
          <p className="text-[24px] leading-[36px] font-bold text-[#ea580c]">{pesoTotal(total)}</p>
        </div>
      )}
    </>
  )
}

export type PayMethod = 'card' | 'gcash' | 'maya' | 'qrph'
export const PAY_LABEL: Record<PayMethod, string> = { card: 'Credit / Debit Card', gcash: 'GCash', maya: 'Maya', qrph: 'QR Ph' }

// Payment method (user's reference): one "Select Payment Method" card that opens a picker sheet
// (Credit / Debit Card, GCash, Maya, QR Ph); once picked, the card shows that method with an orange border.

/** Brand marks: Mastercard-style circles for cards, coloured monograms for the wallets (no official logos in the files) */
function Mark({ method, size = 40 }: { method: PayMethod; size?: number }) {
  if (method === 'card')
    return (
      <svg width={size} height={size * 0.62} viewBox="0 0 40 25" aria-hidden className="shrink-0">
        <circle cx="12.5" cy="12.5" r="12.5" fill="#dc3b2f" />
        <circle cx="27.5" cy="12.5" r="12.5" fill="#eba03e" fillOpacity="0.92" />
      </svg>
    )
  const m = {
    gcash: { bg: '#007cff', fg: '#fff', t: 'G' },
    maya: { bg: '#0b0b0b', fg: '#2ee98a', t: 'm' },
    qrph: { bg: '#1f3a8a', fg: '#fff', t: 'QR' },
  }[method]
  return (
    <span className="flex shrink-0 items-center justify-center rounded-[8px] text-[14px] leading-none font-extrabold" style={{ width: size * 0.7, height: size * 0.7, marginInline: size * 0.15, background: m.bg, color: m.fg }}>
      {m.t}
    </span>
  )
}

const METHODS: PayMethod[] = ['card', 'gcash', 'maya', 'qrph']

const Chevron = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0">
    <path d="m9 6 6 6-6 6" />
  </svg>
)

export function PaymentMethod({ method, onChange }: { method: PayMethod | null; onChange: (m: PayMethod) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="flex flex-col gap-[12px]">
      <SectionTitle icon={<CardIcon />}>
        Payment Method<Req />
      </SectionTitle>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex w-full items-center gap-[12px] rounded-[20px] border bg-white p-[12px] text-left transition-[border-color,transform] duration-150 active:scale-[0.99] ${method ? 'border-[#f97316]' : 'border-[#ececf0]'}`}
      >
        {method ? (
          <Mark method={method} />
        ) : (
          <span className="flex size-[36px] shrink-0 items-center justify-center rounded-[12px] bg-[#fef1e8] text-[#f97316]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 10h18" />
            </svg>
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[15px] leading-[22px] font-semibold text-[#3f3f46]">{method ? PAY_LABEL[method] : 'Select Payment Method'}</span>
          <span className="truncate text-[12px] leading-[18px] text-text-secondary">{method ? `Pay via ${PAY_LABEL[method]}` : 'GCash, Maya, QR Ph, Credit / Debit Card'}</span>
        </span>
        <Chevron />
      </button>

      <ScheduleSheet open={open} onClose={() => setOpen(false)} label="Payment Method">
        <h2 className="pr-[48px] pb-[16px] text-[20px] leading-[28px] font-bold text-[#1e293b]">Payment Method</h2>
        <div className="-mx-[24px] h-px bg-[#f1f5f9]" />
        <div role="radiogroup" aria-label="Payment Method" className="mt-[20px] flex flex-col gap-[10px]">
          {METHODS.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={method === id}
              onClick={() => {
                onChange(id)
                setOpen(false)
              }}
              className={`flex h-[64px] w-full items-center gap-[14px] rounded-[16px] border px-[14px] text-left transition-colors duration-150 active:bg-[#fafafa] ${method === id ? 'border-[#f97316]' : 'border-[#f1f5f9]'}`}
            >
              <Mark method={id} />
              <span className="flex-1 text-[15px] leading-[22px] font-bold text-[#1e293b]">{PAY_LABEL[id]}</span>
              <Chevron />
            </button>
          ))}
        </div>
        <p className="mt-[14px] mb-[8px] flex items-center gap-[8px] text-[14px] leading-[20px] text-[#71717a]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          All transactions are encrypted and secured
        </p>
      </ScheduleSheet>
    </section>
  )
}

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

// Figma: Contact details (node 12348:874) — Email address + Mobile number (PH +63).
// The email card is Figma "StepAddOns" (user-supplied frames): Email + Confirm email, in four states —
// default, focused (orange border), "Emails don't match" (red field + message) and Confirmed (green field + tick).
export function ContactDetails({ onConfirmed }: { onConfirmed?: (ok: boolean) => void }) {
  // Prototype controls can pin one of the four states; remount so the pinned state starts from its own values
  const { emailState } = useProtoFlags()
  return <ContactDetailsForm key={emailState} pinned={emailState} onConfirmed={onConfirmed} />
}

function ContactDetailsForm({ pinned, onConfirmed }: { pinned: ProtoFlags['emailState']; onConfirmed?: (ok: boolean) => void }) {
  const { user } = useAuth()
  const seed = pinned === 'auto' ? (user?.email ?? '') : pinned === 'default' || pinned === 'focus' ? '' : 'tin@email.com'
  const [email, setEmail] = useState(seed)
  const [confirm, setConfirm] = useState(pinned === 'mismatch' ? 'tin@emai' : seed)
  const [confirmBlurred, setConfirmBlurred] = useState(pinned === 'mismatch')
  const [mobile, setMobile] = useState('')
  const confirmed = isEmail(email) && confirm === email
  useEffect(() => onConfirmed?.(confirmed), [confirmed, onConfirmed])
  const mismatch = confirm !== '' && confirm !== email && (confirmBlurred || confirm.length >= email.length)
  const field = 'h-[52.735px] w-full overflow-clip rounded-16 border px-[12.488px] text-[15px] outline-none transition-colors duration-150 placeholder:text-text-secondary'
  return (
    <section className="flex w-full flex-col gap-[12px]">
      <div className="flex h-[19.492px] w-full items-center">
        <span className="mr-[7.992px]">
          <MailIcon />
        </span>
        <p className="text-[13px] leading-[19.5px] font-medium whitespace-nowrap text-text-secondary">Contact details</p>
      </div>

      <div className="flex flex-col gap-[16px] rounded-[20px] border-[0.5px] border-border-default bg-white p-[16px]">
        <div className="flex flex-col gap-[4px]">
          <h3 className="text-[16px] leading-[24px] font-bold text-text-primary">
            Email address<Req />
          </h3>
          <p className="text-[13px] leading-[20px] text-[#5e5d5f]">Your boarding pass will be sent here. Type it twice so we know it’s right.</p>
        </div>
        <input
          id="review-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="e.g. johndoe@email.com"
          aria-label="Email address"
          className={`${field} bg-white text-text-primary focus:border-[#f97316] ${pinned === 'focus' ? 'border-[#f97316]' : 'border-border-default'}`}
        />
        <div className="flex flex-col gap-[8px]">
          <div className="flex items-center justify-between">
            <label htmlFor="review-email-confirm" className="text-[13px] leading-[20px] text-[#404040]">
              Confirm email address
            </label>
            {confirmed && <span className="text-[13px] leading-[20px] font-medium text-[#34c759]">Confirmed</span>}
          </div>
          <div className="relative">
            <input
              id="review-email-confirm"
              type="email"
              autoComplete="off"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              onBlur={() => setConfirmBlurred(true)}
              placeholder="e.g. johndoe@email.com"
              aria-invalid={mismatch || undefined}
              className={`${field} ${
                confirmed
                  ? 'border-[#34c759] bg-[#fcfffd] pr-[44px] text-[#34c759]'
                  : mismatch
                    ? 'border-[#ef4444] bg-[#fdf2f1] text-text-primary'
                    : 'border-border-default bg-white text-text-primary focus:border-[#f97316]'
              }`}
            />
            {confirmed && <img alt="" src={tick01} className="pointer-events-none absolute top-1/2 right-[12px] size-[24px] -translate-y-1/2" />}
          </div>
          {mismatch && <p className="text-[13px] leading-[20px] text-[#ef4444]">Emails don’t match. Check both and try again.</p>}
        </div>
      </div>

      <div className="flex flex-col rounded-16 border-[0.5px] border-border-default bg-white p-[16px]">
        <div className="flex w-full flex-col gap-[4px]">
          <div className="flex h-[25.984px] items-center">
            <label htmlFor="review-mobile" className="text-[15px] leading-[22.5px] font-semibold text-text-primary">
              Mobile number<Req />
            </label>
          </div>
          <p className="text-[12px] leading-[19.5px] text-text-secondary">Required by the shipping line for check-in verification. We won't use this for marketing.</p>
          <div className="flex h-[52.735px] w-full items-center gap-[8px] overflow-clip rounded-16 border-[0.5px] border-border-default bg-white px-[12.488px] py-[0.5px]">
            <span className="flex w-[35.988px] shrink-0 items-center justify-center gap-[8px]">
              <img alt="Philippines" src={philippines} className="size-[17px] object-cover" />
              <img alt="" src={caretDown} className="h-[4px] w-[7px]" />
            </span>
            <span className="flex h-[53px] w-0 shrink-0 items-center justify-center">
              <img alt="" src={line10} className="h-[0.5px] w-[53px] max-w-none rotate-90" />
            </span>
            <span className="text-[15px] whitespace-nowrap text-text-secondary">+63</span>
            <input
              id="review-mobile"
              type="tel"
              inputMode="numeric"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/[^\d ]/g, ''))}
              className="min-w-px flex-1 bg-transparent text-[15px] text-text-primary outline-none"
            />
          </div>
        </div>
      </div>
      <FooterTerms className="mt-[12px]" />
    </section>
  )
}

/**
 * Terms note (Figma node 12348:957), above Passengers, styled like the terminal-fee note.
 * The operator policy no longer has its own section: the note shows its key point (free cancellation cutoff) in one line,
 * and "booking policy" opens the full policy (cancellation, refund, baggage, check-in) in a bottom sheet.
 * Inline agreement (no extra modal): completing the booking is the consent.
 */
/** Terms line, under the Mobile number in Contact details (was above the Pay button, Figma node 12348:957) */
export const FooterTerms = ({ className = 'mb-[16px] text-center' }: { className?: string }) => (
  <p className={`${className} text-[11.5px] leading-[17px] text-[#6c6c70]`}>
    By continuing, you agree to our{' '}
    <Link to="/terms" className="font-semibold text-[#f97316] underline">
      Terms of Service
    </Link>{' '}
    and{' '}
    <Link to="/privacy" className="font-semibold text-[#f97316] underline">
      Privacy Policy
    </Link>
    .
  </p>
)

const POLICY_ICONS = { cancellation: 'calendarX', refund: 'refund', baggage: 'bag', checkin: 'clock' } as const

export function TermsNote({ line, operator }: { line: ShippingLine; operator: string }) {
  const [open, setOpen] = useState(false)
  const policy = POLICY[line]
  return (
    <>
      <div className="flex w-full items-start gap-[10px] rounded-16 bg-[#f8f8fa] px-[16px] py-[12px]">
        <img alt="" src={infoNote} className="mt-px size-[15px]" />
        <p className="flex-1 text-[11px] leading-[15.95px] text-[#5e5d5f]">
          <span className="font-semibold text-[#1c1917]">
            {policy.cancellation.title} {policy.cancellation.detail.charAt(0).toLowerCase() + policy.cancellation.detail.slice(1)}.
          </span>{' '}
          Booking policies vary by shipping line. By proceeding with this booking, you acknowledge and agree to{' '}
          <button type="button" onClick={() => setOpen(true)} className="inline font-semibold text-[#f97316]">
            {operator}’s Booking Policy
          </button>
          .
        </p>
      </div>
      {open && (
        <BottomSheet title={`${operator} Booking Policy`} onClose={() => setOpen(false)} maxHeight="auto">
          <div className="px-[16px] pb-[32px]">
            <RowCard>
              {(Object.keys(POLICY_ICONS) as (keyof typeof POLICY_ICONS)[]).map((k) => (
                <IconRow key={k} icon={POLICY_ICONS[k]} title={policy[k].title} detail={policy[k].detail} />
              ))}
            </RowCard>
          </div>
        </BottomSheet>
      )}
    </>
  )
}
