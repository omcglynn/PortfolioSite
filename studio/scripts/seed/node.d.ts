// The studio has no @types/node; these are just the Node APIs seed.ts uses.
declare const process: {argv: string[]; exit(code?: number): never; cwd(): string}

declare module 'node:fs' {
  interface Dirent {
    name: string
    isDirectory(): boolean
  }
  export function existsSync(path: string): boolean
  export function mkdirSync(path: string, options?: {recursive?: boolean}): void
  export function readFileSync(path: string, encoding: 'utf8'): string
  export function writeFileSync(path: string, data: string): void
  export function readdirSync(path: string): string[]
  export function readdirSync(path: string, options: {withFileTypes: true}): Dirent[]
  export function createReadStream(path: string): unknown
}

declare module 'node:path' {
  const path: {
    join(...parts: string[]): string
    resolve(...parts: string[]): string
    relative(from: string, to: string): string
    basename(path: string): string
    extname(path: string): string
    parse(path: string): {name: string; ext: string}
  }
  export default path
}

declare module 'node:child_process' {
  export function execFileSync(file: string, args: string[], options: {cwd: string; encoding: 'utf8'}): string
}
