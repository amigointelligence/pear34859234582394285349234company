import assert from 'node:assert/strict'
import test from 'node:test'
import { getBuyProduct, preorderInfo, type BuyProduct } from './catalog'

test('PearPhone 11 in Lemon requires pre-order with January 8 release date', () => {
  const product = getBuyProduct('pearphone-11')
  assert.ok(product, 'pearphone-11 should exist in catalog')

  const lemon = preorderInfo(product, { colour: 'lemon' })
  assert.deepEqual(lemon, { isPreorder: true, releaseDate: 'January 8' })

  const lemonConfigured = preorderInfo(product, {
    colour: 'lemon',
    storage: '512gb',
    carrier: 'unlocked',
    sim: 'esim',
  })
  assert.deepEqual(lemonConfigured, { isPreorder: true, releaseDate: 'January 8' })
})

test('Other PearPhone 11 colours remain available for immediate purchase', () => {
  const product = getBuyProduct('pearphone-11')
  assert.ok(product, 'pearphone-11 should exist in catalog')

  assert.deepEqual(preorderInfo(product, {}), { isPreorder: false })
  for (const colour of ['cloud-pink', 'mint-green', 'navy', 'space-grey']) {
    assert.deepEqual(preorderInfo(product, { colour }), { isPreorder: false })
  }
})

test('Product-level preorder still works and option-level releaseDate takes precedence', () => {
  const mock: BuyProduct = {
    id: 'mock-phone',
    name: 'Mock Phone',
    kind: 'phone',
    tagline: 'Test',
    price: 10000,
    gallery: [],
    isPreorder: true,
    releaseDate: 'February 1',
    groups: [
      {
        id: 'colour',
        title: 'Colour.',
        subtitle: 'Pick one.',
        options: [
          { id: 'standard', label: 'Standard' },
          { id: 'special', label: 'Special', isPreorder: true, releaseDate: 'March 15' },
        ],
      },
    ],
  }

  assert.deepEqual(preorderInfo(mock, { colour: 'standard' }), { isPreorder: true, releaseDate: 'February 1' })
  assert.deepEqual(preorderInfo(mock, { colour: 'special' }), { isPreorder: true, releaseDate: 'March 15' })
})
