import assert from 'node:assert/strict'
import { num, toAscii } from '../src/digits.js'
import { normalizeBasicConfig } from '../src/persist.js'
import { applyTimesheet, parseTotalExtra } from '../src/timesheet.js'

const near = (a, b) => Math.abs(a - b) < 1e-9

const employees = [
  { id: 'emp_a', name: 'مرضیه نوروزی' },
  { id: 'emp_b', name: '  فرهاد عابدی  ' },
]

const attendance = {
  '2026-11': {
    emp_a: { absent: 2, items: [{ id: 'old', label: 'aa', hours: 4 }] },
    emp_b: { absent: 1, items: [{ id: 'keep', label: 'ezafe', hours: 3 }] },
  },
  '2026-06': {
    emp_a: { absent: 0, items: [{ id: 'older', label: 'past', hours: 9 }] },
  },
}

const apply = sheet =>
  applyTimesheet({
    sheet,
    employees,
    attendance,
    period: '2026-11',
    overLabel: 'اضافه',
    underLabel: 'کسری',
  })

{
  const plus = parseTotalExtra('61:22')
  const minus = parseTotalExtra('-61:22')
  assert.ok(near(plus.hours, 61 + 22 / 60))
  assert.ok(plus.hours > 0)
  assert.ok(near(minus.hours, -(61 + 22 / 60)))
  assert.equal(parseTotalExtra('120:00').hours, 120)
  assert.equal(parseTotalExtra('61:61'), null)
  assert.equal(parseTotalExtra('nope'), null)
  assert.ok(near(parseTotalExtra('۶۱:۲۲').hours, 61 + 22 / 60))
  assert.ok(near(parseTotalExtra('-٨:١٥').hours, -(8 + 15 / 60)))
  assert.equal(toAscii('۰۱۲۳۴۵۶۷۸۹'), '0123456789')
  assert.equal(toAscii('٠١٢٣٤٥٦٧٨٩'), '0123456789')
  assert.equal(toAscii('۸٫۵'), '8.5')
  assert.equal(toAscii('۱٬۲۰۰'), '1200')
  assert.equal(num('۱۲'), 12)
  assert.equal(num(12), 12)
  assert.ok(Number.isNaN(num(undefined)))
  assert.equal(num(null), 0)
}

{
  const hit = apply({ employee: 'مرضیه نوروزی', totalExtra: '61:22' })
  const row = hit.attendance['2026-11'].emp_a
  assert.equal(hit.ok, true)
  assert.equal(hit.matched, 1)
  assert.equal(row.absent, 2)
  assert.equal(row.items.length, 1)
  assert.equal(row.items[0].label, 'اضافه')
  assert.ok(near(row.items[0].hours, 61 + 22 / 60))
  assert.equal(hit.attendance['2026-11'].emp_b.items[0].id, 'keep')
  assert.equal(hit.attendance['2026-06'].emp_a.items[0].id, 'older')
  assert.notEqual(hit.attendance, attendance)
}

{
  const hit = apply({ employee: 'فرهاد عابدی', totalExtra: '-8:15' })
  const row = hit.attendance['2026-11'].emp_b
  assert.equal(row.absent, 1)
  assert.equal(row.items[0].label, 'کسری')
  assert.ok(near(row.items[0].hours, -(8 + 15 / 60)))
  assert.equal(hit.attendance['2026-11'].emp_a.items[0].id, 'old')
}

{
  const miss = apply({ employee: 'nobody', totalExtra: '1:00' })
  assert.equal(miss.ok, true)
  assert.equal(miss.matched, 0)
  assert.equal(miss.attendance, attendance)
}

{
  const cleared = apply({ employee: 'مرضیه نوروزی', totalExtra: '0:00' })
  assert.equal(cleared.matched, 1)
  assert.deepEqual(cleared.attendance['2026-11'].emp_a.items, [])
  assert.equal(cleared.attendance['2026-11'].emp_a.absent, 2)
}

{
  const bad = apply({ employee: '', totalExtra: '1:00' })
  const worse = apply({ employee: 'مرضیه نوروزی', totalExtra: '61:99' })
  assert.equal(bad.ok, false)
  assert.equal(bad.error, 'Not a timesheet export')
  assert.equal(bad.attendance, attendance)
  assert.equal(worse.ok, false)
}

{
  const custom = normalizeBasicConfig({ overLabel: 'اضافه کاری', underLabel: 'کسری کار' })
  assert.equal(custom.overLabel, 'اضافه کاری')
  assert.equal(custom.underLabel, 'کسری کار')
  const fallback = normalizeBasicConfig({})
  assert.equal(fallback.overLabel, 'Over')
  assert.equal(fallback.underLabel, 'Under')
  const blank = normalizeBasicConfig({ overLabel: '   ', underLabel: '' })
  assert.equal(blank.overLabel, 'Over')
  assert.equal(blank.underLabel, 'Under')
}

console.log('timesheet.test.js: all passed')
