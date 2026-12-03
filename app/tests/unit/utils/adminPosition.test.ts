import { describe, expect, it } from 'vitest'
import { useAdminGalleryStore } from '@/store/zustand/adminGallery.store'
import { parsePosition } from '@/utils/adminForms'

describe('panel: detalles de edición', () => {
  it.each([['', 0], [' 3 ', 3], ['12', 12]])('posición %j', (input, expected) => {
    expect(parsePosition(input)).toBe(expected)
  })

  it.each(['tres', '-1', '1,5'])('posición no válida %j', (input) => {
    expect(parsePosition(input)).toBeNaN()
  })

  it('quitar un error no interrumpe un envío en curso', () => {
    useAdminGalleryStore.setState({ isLoading: true, hasError: true, errorMessage: 'x' })
    useAdminGalleryStore.getState().galleryClearError()
    expect(useAdminGalleryStore.getState()).toMatchObject({ isLoading: true, hasError: false, errorMessage: '' })
  })
})
