import { describe, it, expect } from 'vitest'
import { AxiosError, AxiosHeaders } from 'axios'
import { parseApiError } from '@/utils/apiError'
import { createApiError } from '../../helpers/apiError'

describe('parseApiError', () => {
  it('extrae el mensaje de error del backend', () => {
    const err = createApiError(409, 'Ya existe un servicio con ese nombre')
    expect(parseApiError(err)).toEqual({
      message: 'Ya existe un servicio con ese nombre',
      fieldErrors: {},
    })
  })

  it('mapea los errores de validación por campo', () => {
    const err = createApiError(400, 'Datos de entrada inválidos', [
      { field: 'clientName', message: 'El nombre debe tener entre 2 y 60 caracteres' },
    ])
    expect(parseApiError(err)).toEqual({
      message: 'Datos de entrada inválidos',
      fieldErrors: {
        clientName: 'El nombre debe tener entre 2 y 60 caracteres',
      },
    })
  })

  it('retorna mensaje de red cuando la API no responde', () => {
    const err = new AxiosError('Network Error', AxiosError.ERR_NETWORK, {
      headers: new AxiosHeaders(),
    })
    expect(parseApiError(err)).toEqual({
      message: 'No se pudo conectar con el servidor',
      fieldErrors: {},
    })
  })

  it('usa fallback para errores no Axios', () => {
    expect(parseApiError(new Error('boom'), 'Fallo controlado')).toEqual({
      message: 'Fallo controlado',
      fieldErrors: {},
    })
  })
})
