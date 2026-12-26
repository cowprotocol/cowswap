import { loadAllCategories } from './loadAllCategories'

import { getCategories } from '../services/cms'

jest.mock('../services/cms', () => ({ getCategories: jest.fn() }))

const getCategoriesMock = jest.mocked(getCategories)

function mockCategories(entries: unknown[]): void {
  getCategoriesMock.mockResolvedValue(entries as Awaited<ReturnType<typeof getCategories>>)
}

describe('loadAllCategories', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('returns name and slug for valid entries', async () => {
    mockCategories([{ attributes: { name: 'Getting started', slug: 'getting-started' } }])

    await expect(loadAllCategories()).resolves.toEqual([{ name: 'Getting started', slug: 'getting-started' }])
  })

  it('drops malformed entries and keeps the valid ones', async () => {
    mockCategories([
      null,
      {},
      { attributes: { name: '', slug: 'empty-name' } },
      { attributes: { name: '   ', slug: 'blank-name' } },
      { attributes: { name: 42, slug: 'numeric-name' } },
      { attributes: { name: 'No slug' } },
      { attributes: { name: 'Object slug', slug: {} } },
      { attributes: { name: 'Unroutable slug', slug: 'Not A Slug' } },
      { attributes: { name: 'Getting started', slug: 'getting-started' } },
    ])

    await expect(loadAllCategories()).resolves.toEqual([{ name: 'Getting started', slug: 'getting-started' }])
  })

  it('returns an empty list when the CMS request fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined)
    getCategoriesMock.mockRejectedValue(new Error('CMS down'))

    await expect(loadAllCategories()).resolves.toEqual([])
  })
})
