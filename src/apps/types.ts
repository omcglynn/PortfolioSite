import type { ComponentType } from 'react';

export interface AppProps {
  windowId: string;
  args?: Record<string, string>;
}

export interface AppDef {
  id: string;
  title: string | ((args?: Record<string, string>) => string);
  icon: string | ((args?: Record<string, string>) => string);
  component: ComponentType<AppProps>;
  width: number;
  height: number;
  /** Which arg makes a window distinct. Without it, the app is single-instance. */
  instanceKey?: string;
}
