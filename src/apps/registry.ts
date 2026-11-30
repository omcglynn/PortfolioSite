import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { AppDef, AppProps } from './types';

const manifests = import.meta.glob<{ default: AppDef }>('./*/manifest.ts', { eager: true });

/** Every app, keyed by id, discovered from src/apps/<id>/manifest.ts. */
export const apps: Record<string, AppDef> = Object.fromEntries(
  Object.values(manifests).map((m) => [m.default.id, m.default]),
);

const components = new Map<string, LazyExoticComponent<ComponentType<AppProps>>>();

export function appComponent(id: string) {
  let c = components.get(id);
  if (!c) {
    c = lazy(apps[id].load);
    components.set(id, c);
  }
  return c;
}
