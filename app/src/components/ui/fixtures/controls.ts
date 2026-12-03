// src/components/ui/fixtures/controls.ts — ayudas para declarar controles en historias de Storybook.
import { useState } from 'react'

/** Control de selección con todas las opciones de una variante. */
export const select = <T extends string>(options: readonly T[]) => ({
  control: 'select' as const,
  options,
})

/** Control de opciones visibles (2 a 4 opciones). */
export const radio = <T extends string>(options: readonly T[]) => ({
  control: 'inline-radio' as const,
  options,
})

/** Oculta una prop que no se edita desde el panel (nodos React, íconos). */
export const hidden = { control: false as const }

/**
 * Estado de un componente controlado dentro de una historia: la vista responde a la
 * interacción del usuario y un cambio en Controls reemplaza ese estado sin useEffect.
 */
export function useArgState<T>(argValue: T): [T, (value: T) => void] {
  const [state, setState] = useState({ source: argValue, value: argValue })
  if (!Object.is(state.source, argValue)) {
    setState({ source: argValue, value: argValue })
  }
  const value = Object.is(state.source, argValue) ? state.value : argValue
  return [value, (next: T) => setState({ source: argValue, value: next })]
}
