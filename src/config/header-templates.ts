import type { ClientKey, EditableHeadersState } from '../types/workflow'

const COMMON_HEADERS = {
  accept: 'application/json',
  'content-type': 'application/json',
  'x-source-system': 'biz-mock-web',
}

const B_FIXED_HEADERS = {
  'x-biz-side': 'B',
  'x-platform': 'ops-web',
  'x-app-code': 'biz-mock-b',
}

const C_FIXED_HEADERS = {
  'x-biz-side': 'C',
  'x-platform': 'consumer-web',
  'x-app-code': 'biz-mock-c',
}

export const DEFAULT_EDITABLE_HEADERS: EditableHeadersState = {
  b: {
    ticket: '',
    relatedId: '',
  },
  c: {
    ticket: '',
  },
}

export function getFixedHeaders(client: ClientKey): Record<string, string> {
  return {
    ...COMMON_HEADERS,
    ...(client === 'b' ? B_FIXED_HEADERS : C_FIXED_HEADERS),
  }
}

export function buildRuntimeHeaders(
  client: ClientKey,
  editableHeaders: EditableHeadersState,
): Record<string, string> {
  const fixedHeaders = getFixedHeaders(client)

  if (client === 'b') {
    return {
      ...fixedHeaders,
      'x-ticket': editableHeaders.b.ticket,
      'x-related-id': editableHeaders.b.relatedId,
    }
  }

  return {
    ...fixedHeaders,
    'x-ticket': editableHeaders.c.ticket,
  }
}

