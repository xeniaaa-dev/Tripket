import { useEffect, useState } from 'react'
import { formatTime, portName, type Departure } from '../../data/schedule'
import ScheduleSheet from './ScheduleSheet'

// Tapped a "Booking closed" sailing on Schedule: explains why it can't be booked (booking closes 1 hour before departure).
// Not the same as Departed: the boat hasn't left yet.
export default function BookingClosedSheet({ trip, onClose }: { trip: Departure | null; onClose: () => void }) {
  // keep the last trip while the sheet slides out
  const [shown, setShown] = useState(trip)
  useEffect(() => {
    if (trip) setShown(trip)
  }, [trip])
  const d = trip ?? shown
  const leaves = d ? (d.actualDeparture ?? d.departure) : null
  const closedAt = leaves ? new Date(leaves.getTime() - 60 * 60e3) : null

  return (
    <ScheduleSheet open={!!trip} onClose={onClose} label="Booking closed">
      {d && leaves && closedAt && (
        <div className="flex flex-col items-center pt-[8px] text-center">
          <span className="flex size-[56px] items-center justify-center rounded-full bg-[#fff1e6] text-[#f97316]">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </span>
          <h2 className="mt-[16px] text-[20px] leading-[28px] font-bold text-[#1c1917]">Booking closed</h2>
          <p className="mt-[6px] text-[14px] leading-[20px] text-[#6c6c70]">
            Online booking closes <span className="font-semibold text-[#1c1917]">1 hour before departure</span>. This trip can't be booked anymore.
          </p>

          <div className="mt-[20px] w-full rounded-[16px] border border-[#e5e5ea] text-left">
            <div className="flex items-center gap-[10px] border-b border-[#f2f2f7] px-[16px] py-[12px]">
              <img alt="" src={d.operator.logo} className="size-[28px] shrink-0 rounded-[8px] border border-[#ececec] bg-white object-contain p-[2px]" />
              <div className="min-w-0">
                <p className="truncate text-[14px] leading-[20px] font-semibold text-[#1c1917]">
                  {portName(d.origin.name)} to {portName(d.destination.name)}
                </p>
                <p className="truncate text-[12px] leading-[16px] text-[#8e8e93]">{d.operator.name}</p>
              </div>
            </div>
            <div className="flex">
              <div className="flex-1 px-[16px] py-[10px]">
                <p className="text-[11px] leading-[16px] text-[#8e8e93] uppercase">Departs</p>
                <p className="text-[16px] leading-[24px] font-bold text-[#1c1917]">{formatTime(leaves)}</p>
              </div>
              <div className="flex-1 border-l border-[#f2f2f7] px-[16px] py-[10px]">
                <p className="text-[11px] leading-[16px] text-[#8e8e93] uppercase">Booking closed at</p>
                <p className="text-[16px] leading-[24px] font-bold text-[#c2410c]">{formatTime(closedAt)}</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-[24px] h-[48px] w-full rounded-full bg-[#f97316] text-[15px] font-bold text-white transition-transform active:scale-[0.98]"
          >
            Choose another trip
          </button>
        </div>
      )}
    </ScheduleSheet>
  )
}
