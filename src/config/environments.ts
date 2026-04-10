import type { ClientKey, EnvironmentDefinition, EnvironmentKey } from '../types/workflow'

export const ENVIRONMENTS: Record<EnvironmentKey, EnvironmentDefinition> = {
  dev: {
    key: 'dev',
    label: '开发环境',
    domains: {
      b: 'https://dev-b.example.com',
      c: 'https://dev-c.example.com',
    },
  },
  test: {
    key: 'test',
    label: '测试环境',
    domains: {
      b: 'https://test-b.example.com',
      c: 'https://test-c.example.com',
    },
  },
}

export function getBaseUrl(environment: EnvironmentKey, client: ClientKey): string {
  return ENVIRONMENTS[environment].domains[client]
}

