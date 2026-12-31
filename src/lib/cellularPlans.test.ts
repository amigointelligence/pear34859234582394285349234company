import test from 'node:test'
import assert from 'node:assert/strict'
import {
  isCellularSupportedDevice,
  parsePlanFromSummary,
  resolveDeviceCellularPlan,
  validateDevicePlanUpdate,
} from './cellularPlans'

test('isCellularSupportedDevice accepts all 7 Pear Cellular phones and rejects other devices', () => {
  for (const id of ['pearphone-11-pro', 'pearphone-11', 'pearphone-mini', 'ophone-14-pro', 'ophone-14', 'banana-13-pro', 'banana-13']) {
    assert.equal(isCellularSupportedDevice(id), true)
  }
  assert.equal(isCellularSupportedDevice('pearbook-pro'), false)
  assert.equal(isCellularSupportedDevice('airbuds'), false)
})

test('parsePlanFromSummary detects Lite, Plus, and Max plan strings from checkout orders', () => {
  assert.equal(parsePlanFromSummary(['Sunset', '256GB', 'Pear Cellular', 'Plus Plan (14G · $15.99/mo)', 'eSIM']), 'plus')
  assert.equal(parsePlanFromSummary(['Lite Plan (13G+ · $9.99/mo)']), 'lite')
  assert.equal(parsePlanFromSummary(['max plan (14G+ · $30.99/mo)']), 'max')
  assert.equal(parsePlanFromSummary(['Sunset', '512GB', 'Unlocked', 'eSIM']), null)
})

test('resolveDeviceCellularPlan prioritizes account records over order summary including explicit removals', () => {
  const withOrderPlan = {
    productId: 'pearphone-11-pro',
    summary: ['Sunset', '256GB', 'Plus Plan (14G · $15.99/mo)', 'eSIM'],
  }

  assert.deepEqual(resolveDeviceCellularPlan(withOrderPlan, null), {
    planId: 'plus',
    source: 'order',
  })

  assert.deepEqual(
    resolveDeviceCellularPlan(withOrderPlan, { planId: 'max', updatedAt: '2026-12-30T00:00:00.000Z' }),
    { planId: 'max', source: 'account', updatedAt: '2026-12-30T00:00:00.000Z' },
  )

  // Explicit removal overrides the checkout summary plan
  assert.equal(
    resolveDeviceCellularPlan(withOrderPlan, { planId: null, updatedAt: '2026-12-30T00:00:00.000Z' }),
    null,
  )

  const unlocked = {
    productId: 'pearphone-11-pro',
    summary: ['Sunset', '512GB', 'Unlocked', 'eSIM'],
  }
  assert.equal(resolveDeviceCellularPlan(unlocked, null), null)
  assert.deepEqual(
    resolveDeviceCellularPlan(unlocked, { planId: 'lite', updatedAt: '2026-12-30T00:00:00.000Z' }),
    { planId: 'lite', source: 'account', updatedAt: '2026-12-30T00:00:00.000Z' },
  )

  assert.equal(
    resolveDeviceCellularPlan({ productId: 'pearbook-pro', summary: ['Plus Plan'] }, { planId: 'max', updatedAt: '2026-12-30T00:00:00.000Z' }),
    null,
  )
})

test('validateDevicePlanUpdate enforces supported devices and valid plan tiers', () => {
  assert.equal(validateDevicePlanUpdate({ productId: 'pearphone-11-pro', action: 'add', planId: 'plus' }), 'plus')
  assert.equal(validateDevicePlanUpdate({ productId: 'pearphone-mini', action: 'change', planId: 'max' }), 'max')
  assert.equal(validateDevicePlanUpdate({ productId: 'pearphone-11', action: 'remove', planId: 'plus' }), null)

  assert.throws(() => validateDevicePlanUpdate({ productId: 'pearbook-pro', action: 'add', planId: 'lite' }))
  assert.throws(() => validateDevicePlanUpdate({ productId: 'pearphone-11-pro', action: 'add', planId: null }))
  assert.throws(() => validateDevicePlanUpdate({ productId: 'pearphone-11-pro', action: 'change' }))
})
