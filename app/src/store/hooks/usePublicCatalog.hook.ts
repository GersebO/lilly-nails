import { useEffect } from 'react'
import { useGalleryItem } from './useGalleryItem.hook'
import { useService } from './useService.hook'
import { useSetting } from './useSetting.hook'
import { config } from '@/utils/config'
import { fallbackServices, fallbackSettings, fallbackWorks } from '@/utils/fallbackContent'
import type { IPublicSettings } from '@/store/interfaces/setting.interface'

/**
 * Catálogo público. Mientras la API no responda (o si falla) entrega el contenido de
 * respaldo, para que la clienta siempre pueda escribir por WhatsApp.
 */
export function usePublicCatalog() {
  const { serviceList, serviceGetPublic } = useService()
  const { galleryItemList, galleryItemGetPublic } = useGalleryItem()
  const { settings, settingGetPublic } = useSetting()

  useEffect(() => {
    void serviceGetPublic()
    void galleryItemGetPublic()
    void settingGetPublic()
  }, [serviceGetPublic, galleryItemGetPublic, settingGetPublic])

  const merged: IPublicSettings = { ...fallbackSettings(config.whatsappFallback), ...settings }

  return {
    services: serviceList ?? fallbackServices,
    works: galleryItemList ?? fallbackWorks,
    settings: merged,
  }
}
