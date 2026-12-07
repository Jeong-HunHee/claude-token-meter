export type TokenLine = string
export type TokenTotal = { input: number; output: number }
declare module 'claude-code' {
  interface PluginState {
    'token-meter': { last: TokenLine | null; total: TokenTotal; limits: TokenLine | null }
  }
}
