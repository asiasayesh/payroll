const TOTAL = /^(-)?(\d+):(\d{1,2})$/

export const parseTotalExtra = (raw) => {
  const match = String(raw ?? '').trim().match(TOTAL)
  const minutes = Number(match?.[3])
  const magnitude = Number(match?.[2]) + minutes / 60
  return match && minutes <= 60 ? { hours: match[1] ? -magnitude : magnitude } : null
}

const rowFor = (prev, item) => ({
  absent: Math.max(0, Math.floor(Number(prev?.absent) || 0)),
  items: item ? [item] : []
})

export const applyTimesheet = ({
  sheet,
  employees = [],
  attendance = {},
  period,
  overLabel,
  underLabel
}) => {
  const name = String(sheet?.employee ?? '').trim()
  const parsed = parseTotalExtra(sheet?.totalExtra)
  const hits = name && parsed
    ? employees.filter((emp) => String(emp?.name ?? '').trim() === name)
    : []
  const label = parsed?.hours < 0 ? underLabel : overLabel
  const base = `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  const item = parsed?.hours ? { label, hours: parsed.hours } : null
  const rows = attendance[period] || {}
  const nextRows = Object.fromEntries(hits.map((emp) => [
    emp.id,
    rowFor(rows[emp.id], item && { ...item, id: `${base}_${emp.id}` })
  ]))
  return {
    ok: Boolean(name && parsed),
    matched: hits.length,
    error: name && parsed ? null : 'Not a timesheet export',
    attendance: hits.length
      ? { ...attendance, [period]: { ...rows, ...nextRows } }
      : attendance
  }
}
