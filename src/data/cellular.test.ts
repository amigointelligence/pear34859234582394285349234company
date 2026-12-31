import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CELLULAR_CARRIER_ID,
  cellularPlans,
  cellularPhoneIds,
  cellularQuickBar,
  formatMonthly,
  getCellularPlan,
  isCellularPlanId,
} from './cellular'
import {
  activeGroups,
  displayName,
  getBuyProduct,
  imageFilterFor,
  isComplete,
  optionSummary,
  priceFor,
} from './catalog'

test('cellularPlans defines Lite, Plus, and Max with requested network and pricing', () => {
  assert.equal(cellularPlans.length, 3)

  const lite = getCellularPlan('lite')
  const plus = getCellularPlan('plus')
  const max = getCellularPlan('max')

  assert.equal(lite?.network, '13G+')
  assert.equal(lite?.monthlyCents, 999)
  assert.equal(formatMonthly(lite!.monthlyCents), '$9.99/mo')

  assert.equal(plus?.network, '14G')
  assert.equal(plus?.monthlyCents, 1599)
  assert.equal(formatMonthly(plus!.monthlyCents), '$15.99/mo')

  assert.equal(max?.network, '14G+')
  assert.equal(max?.monthlyCents, 3099)
  assert.equal(formatMonthly(max!.monthlyCents), '$30.99/mo')

  assert.equal(isCellularPlanId('lite'), true)
  assert.equal(isCellularPlanId('ultra'), false)
})

test('cellularQuickBar lists PearPhone, Orange, Banana, and Explore Plans in order', () => {
  assert.deepEqual(
    cellularQuickBar.map((item) => item.label),
    ['PearPhone', 'Orange', 'Banana', 'Explore Plans'],
  )
  assert.equal(cellularQuickBar.find((item) => item.id === 'orange')?.href, '/cellular/ophone')
  assert.equal(cellularQuickBar.find((item) => item.id === 'banana')?.href, '/cellular/banana')
  assert.deepEqual([...cellularPhoneIds], [
    'pearphone-11-pro',
    'pearphone-11',
    'pearphone-mini',
    'ophone-14-pro',
    'ophone-14',
    'banana-13-pro',
    'banana-13',
  ])
  for (const id of ['pearphone-11', 'pearphone-mini']) {
    const p = getBuyProduct(id)!
    assert.ok(p)
    assert.equal(activeGroups(p, { carrier: CELLULAR_CARRIER_ID }).some((g) => g.id === 'plan'), true)
  }
})

test('Plan option group is only active when carrier is Pear Cellular', () => {
  const pearPhone = getBuyProduct('pearphone-11-pro')!
  assert.ok(pearPhone)

  const unlockedGroups = activeGroups(pearPhone, { carrier: 'unlocked' })
  assert.equal(unlockedGroups.some((g) => g.id === 'plan'), false)

  const cellularGroups = activeGroups(pearPhone, { carrier: CELLULAR_CARRIER_ID })
  assert.equal(cellularGroups.some((g) => g.id === 'plan'), true)

  assert.equal(
    isComplete(pearPhone, { colour: 'sunset', storage: '256gb', carrier: 'unlocked', sim: 'esim' }),
    true,
  )
  assert.equal(
    isComplete(pearPhone, { colour: 'sunset', storage: '256gb', carrier: CELLULAR_CARRIER_ID, sim: 'esim' }),
    false,
  )
  assert.equal(
    isComplete(pearPhone, {
      colour: 'sunset',
      storage: '256gb',
      carrier: CELLULAR_CARRIER_ID,
      plan: 'plus',
      sim: 'esim',
    }),
    true,
  )
})

test('oPhone 14 Pro uses real colours, 256GB-4TB (+$200) storage, and $1,299/$1,399 pricing without PearCare', () => {
  const ophone = getBuyProduct('ophone-14-pro')!
  assert.ok(ophone)
  assert.equal(ophone.care, undefined)

  const colours = ophone.groups.find((g) => g.id === 'colour')!.options
  assert.deepEqual(
    colours.map((c) => c.label),
    ['Sunset', 'Cream', 'Rose Gray', 'Ocean Blue', 'Foliage', 'Strawberry'],
  )
  for (const c of colours) {
    assert.ok(c.image?.startsWith('/assets/aistudio/'))
    assert.equal(c.imageFilter, undefined)
  }

  const storage = ophone.groups.find((g) => g.id === 'storage')!.options
  assert.deepEqual(
    storage.map((s) => [s.label, s.upcharge]),
    [
      ['256GB', 0],
      ['512GB', 20000],
      ['1TB', 40000],
      ['2TB', 60000],
      ['4TB', 80000],
    ],
  )

  assert.equal(priceFor(ophone, { model: 'pro', storage: '256gb' }), 129900)
  assert.equal(priceFor(ophone, { model: 'pro', storage: '4tb' }), 209900)
  assert.equal(priceFor(ophone, { model: 'pro-max', storage: '256gb' }), 139900)
  assert.equal(priceFor(ophone, { model: 'pro-max', storage: '1tb' }), 179900)
  assert.equal(imageFilterFor(ophone, { colour: 'sunset' }), undefined)

  assert.equal(ophone.groups.some((g) => g.id === 'carrier'), false)
  assert.equal(activeGroups(ophone, {}).some((g) => g.id === 'plan'), true)

  const models = ophone.groups.find((g) => g.id === 'model')!.options
  assert.deepEqual(
    models.map((m) => [m.label, m.detail]),
    [
      ['oPhone 14 Pro', '6.6-inch display'],
      ['oPhone 14 Pro Max', '7-inch display'],
    ],
  )
})

test('Banana 13 Pro uses static lineup image, 6 colours, 256GB-2TB (+$100) storage, and $999/$1,099 pricing without PearCare or carrier', () => {
  const banana = getBuyProduct('banana-13-pro')!
  assert.ok(banana)
  assert.equal(banana.care, undefined)
  assert.deepEqual(banana.gallery, ['/assets/aistudio/Banana13Pro_cfd437fb.png'])

  const colours = banana.groups.find((g) => g.id === 'colour')!.options
  assert.deepEqual(
    colours.map((c) => c.label),
    ['Silver', 'Jet Black', 'Gold', 'Blue', 'Red', 'Orange'],
  )
  for (const c of colours) {
    assert.equal(c.image, undefined)
    assert.equal(c.imageFilter, undefined)
  }

  const models = banana.groups.find((g) => g.id === 'model')!.options
  assert.deepEqual(
    models.map((m) => [m.id, m.label, m.detail, m.price]),
    [
      ['6.3', '6.3-inch display', 'Banana 13 Pro', 99900],
      ['6.9', '6.9-inch display', 'Banana 13 Pro', 109900],
    ],
  )

  const storage = banana.groups.find((g) => g.id === 'storage')!.options
  assert.deepEqual(
    storage.map((s) => [s.label, s.upcharge]),
    [
      ['256GB', 0],
      ['512GB', 10000],
      ['1TB', 20000],
      ['2TB', 30000],
    ],
  )

  assert.equal(priceFor(banana, { model: '6.3', storage: '256gb' }), 99900)
  assert.equal(priceFor(banana, { model: '6.9', storage: '2tb' }), 139900)
  assert.equal(displayName(banana, { model: '6.9' }), 'Banana 13 Pro')
  assert.equal(optionSummary(banana, { model: '6.9', colour: 'silver', storage: '256gb', plan: 'lite', sim: 'esim' })[0], '6.9-inch display')
  assert.equal(banana.groups.some((g) => g.id === 'carrier'), false)
  assert.equal(activeGroups(banana, {}).some((g) => g.id === 'plan'), true)
  assert.equal(getBuyProduct('pearphone-11-pro')?.care, 'PearPhone')
})

test('oPhone 14 uses 6 colour previews, single size, 256GB-1TB (+$200) starting at $899, and Pear Cellular plans without PearCare or carrier', () => {
  const ophone14 = getBuyProduct('ophone-14')!
  assert.ok(ophone14)
  assert.equal(ophone14.isNew, true)
  assert.equal(ophone14.care, undefined)
  assert.equal(ophone14.learnMore, '/cellular/ophone')
  assert.equal(ophone14.groups.some((g) => g.id === 'model'), false)
  assert.equal(ophone14.groups.some((g) => g.id === 'carrier'), false)

  const colours = ophone14.groups.find((g) => g.id === 'colour')!.options
  assert.deepEqual(
    colours.map((c) => [c.label, c.image]),
    [
      ['Coral', '/assets/aistudio/Coral_f350843f.png'],
      ['Glacier', '/assets/aistudio/Glacier_4f014522.png'],
      ['Plum', '/assets/aistudio/Plum_94a5692c.png'],
      ['Maple', '/assets/aistudio/Maple_3602cce7.png'],
      ['Neon', '/assets/aistudio/Neon_3ecffd16.png'],
      ['Jade', '/assets/aistudio/Jade_277436aa.png'],
    ],
  )
  for (const c of colours) {
    assert.equal(c.imageFilter, undefined)
  }

  const storage = ophone14.groups.find((g) => g.id === 'storage')!.options
  assert.deepEqual(
    storage.map((s) => [s.label, s.upcharge]),
    [
      ['256GB', 0],
      ['512GB', 20000],
      ['1TB', 40000],
    ],
  )

  assert.equal(priceFor(ophone14, { storage: '256gb' }), 89900)
  assert.equal(priceFor(ophone14, { storage: '512gb' }), 109900)
  assert.equal(priceFor(ophone14, { storage: '1tb' }), 129900)
  assert.equal(activeGroups(ophone14, {}).some((g) => g.id === 'plan'), true)
  assert.equal(isComplete(ophone14, { colour: 'coral', storage: '256gb', plan: 'plus', sim: 'esim' }), true)
  assert.equal(isComplete(ophone14, { colour: 'coral', storage: '256gb', sim: 'esim' }), false)
})

test('Banana 13 uses static uploaded image, 2 sizes ($799 6.3-inch & $699 5.6-inch mini), 7 colours, and +$50 storage tiers', () => {
  const banana13 = getBuyProduct('banana-13')!
  assert.ok(banana13)
  assert.equal(banana13.isNew, true)
  assert.equal(banana13.care, undefined)
  assert.equal(banana13.learnMore, '/cellular/banana')
  assert.deepEqual(banana13.gallery, ['/assets/aistudio/Banana13_68f1cbf7.png'])
  assert.equal(banana13.groups.some((g) => g.id === 'carrier'), false)

  const models = banana13.groups.find((g) => g.id === 'model')!.options
  assert.deepEqual(
    models.map((m) => [m.id, m.label, m.detail, m.price]),
    [
      ['13', 'Banana 13', '6.3-inch display', 79900],
      ['13-mini', 'Banana 13 mini', '5.6-inch display', 69900],
    ],
  )

  const colours = banana13.groups.find((g) => g.id === 'colour')!.options
  assert.deepEqual(
    colours.map((c) => c.label),
    ['Silver', 'Pink', 'Jet Black', 'Blue', 'Yellow', 'Coral', 'Purple'],
  )
  for (const c of colours) {
    assert.equal(c.image, undefined)
    assert.equal(c.imageFilter, undefined)
  }

  const storage = banana13.groups.find((g) => g.id === 'storage')!.options
  assert.deepEqual(
    storage.map((s) => [s.label, s.upcharge]),
    [
      ['256GB', 0],
      ['512GB', 5000],
      ['1TB', 10000],
      ['2TB', 15000],
    ],
  )

  assert.equal(priceFor(banana13, { model: '13', storage: '256gb' }), 79900)
  assert.equal(priceFor(banana13, { model: '13', storage: '512gb' }), 84900)
  assert.equal(priceFor(banana13, { model: '13-mini', storage: '256gb' }), 69900)
  assert.equal(priceFor(banana13, { model: '13-mini', storage: '512gb' }), 74900)
  assert.equal(priceFor(banana13, { model: '13-mini', storage: '1tb' }), 79900)
  assert.equal(priceFor(banana13, { model: '13-mini', storage: '2tb' }), 84900)
  assert.equal(displayName(banana13, { model: '13' }), 'Banana 13')
  assert.equal(displayName(banana13, { model: '13-mini' }), 'Banana 13 mini')
  assert.deepEqual(
    optionSummary(banana13, { model: '13-mini', colour: 'pink', storage: '512gb', plan: 'plus', sim: 'esim' }),
    ['Pink', '512GB storage', 'Plus Plan (14G · $15.99/mo)', 'eSIM'],
  )
  assert.equal(activeGroups(banana13, {}).some((g) => g.id === 'plan'), true)
  assert.equal(isComplete(banana13, { model: '13-mini', colour: 'pink', storage: '1tb', plan: 'plus', sim: 'esim' }), true)
})
