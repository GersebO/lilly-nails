import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAdminGalleryStore } from '@/store/zustand/adminGallery.store'
import { useAdminSettingStore } from '@/store/zustand/adminSetting.store'
import { api } from '@/utils/api'
import { MAX_PHOTO_BYTES, photoError } from '@/utils/photo'
import { createApiError } from '../../helpers/apiError'

const ok = <T,>(data: T) => ({ data: { success: true, data } })
const data = { title: 'Flores', subtitle: '', description: '', sortOrder: 1, published: false }
const photo = new File(['x'], 'u.jpg', { type: 'image/jpeg' })

describe('galería y fotos del panel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAdminGalleryStore.setState({ galleryList: [] })
    useAdminGalleryStore.getState().galleryClearError()
    useAdminSettingStore.setState({ values: {} })
  })

  it('con foto la sube como formulario, sin mandar un id vacío', async () => {
    vi.mocked(api.post).mockResolvedValue(ok({ id: 'g1', sortOrder: 1, createdAt: '' }))
    await expect(useAdminGalleryStore.getState().gallerySave({ ...data, id: undefined, photo })).resolves.toBe(true)
    const [url, body] = vi.mocked(api.post).mock.calls[0]
    expect(url).toBe('/gallery/upload')
    const form = body as FormData
    expect(form.has('id')).toBe(false)
    expect(form.get('published')).toBe('false')
    expect(form.get('photo')).toBeInstanceOf(File)
    expect(useAdminGalleryStore.getState().galleryList).toHaveLength(1)
  })

  it('sin foto nueva solo guarda los datos', async () => {
    vi.mocked(api.post).mockResolvedValue(ok({ id: 'g1', sortOrder: 1, createdAt: '' }))
    await useAdminGalleryStore.getState().gallerySave({ ...data, id: 'g1' })
    expect(api.post).toHaveBeenCalledWith('/gallery/upsert', { ...data, id: 'g1' })
  })

  it('muestra el motivo si la API rechaza la foto', async () => {
    vi.mocked(api.post).mockRejectedValue(createApiError(413, 'La foto supera los 10 MB'))
    await expect(useAdminGalleryStore.getState().gallerySave({ ...data, photo })).resolves.toBe(false)
    expect(useAdminGalleryStore.getState().errorMessage).toBe('La foto supera los 10 MB')
  })

  it('pone y quita la foto de perfil', async () => {
    vi.mocked(api.post).mockResolvedValue(ok({ key: 'profileImagePath', value: '/uploads/a.webp' }))
    await useAdminSettingStore.getState().settingSetProfilePhoto(photo)
    expect(useAdminSettingStore.getState().values?.profileImagePath).toBe('/uploads/a.webp')
    vi.mocked(api.delete).mockResolvedValue(ok({ key: 'profileImagePath', value: null }))
    await useAdminSettingStore.getState().settingSetProfilePhoto(null)
    expect(useAdminSettingStore.getState().values?.profileImagePath).toBeNull()
  })

  it('avisa antes de subir una foto demasiado pesada', () => {
    const big = new File(['x'], 'g.jpg')
    Object.defineProperty(big, 'size', { value: MAX_PHOTO_BYTES + 1 })
    expect(photoError(big)).toBe('La foto supera los 10 MB')
    expect(photoError(photo)).toBe('')
  })
})
