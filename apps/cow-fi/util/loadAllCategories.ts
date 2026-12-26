import { normalizeError } from '@cowprotocol/common-utils/errors'

import { isValidCmsSlug } from './cmsValidation'

import { Category, getCategories } from '../services/cms'

export interface CategoryLink {
  name: string
  slug: string
}

/** Drops entries without a name or a routable slug. Returns an empty list if the CMS request fails. */
export async function loadAllCategories(): Promise<CategoryLink[]> {
  try {
    const categories = await getCategories()

    return (categories ?? []).reduce<CategoryLink[]>((acc, category: Category) => {
      const name: unknown = category?.attributes?.name
      const slug: unknown = category?.attributes?.slug

      if (typeof name === 'string' && name.trim() && typeof slug === 'string' && isValidCmsSlug(slug)) {
        acc.push({ name, slug })
      }

      return acc
    }, [])
  } catch (err: unknown) {
    const error = normalizeError(err)

    console.error('Error loading categories for resources page:', error)
    return []
  }
}
