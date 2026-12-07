import { atom, read, update } from 'claude-code'
import type { Register, TurnUsage } from 'claude-code'

type Tally = { input: number; cacheRead: number; cacheWrite: number; output: number; requests: number }

const empty = (): Tally => ({ input: 0, cacheRead: 0, cacheWrite: 0, output: 0, requests: 0 })

// The token line, kept in session state so the row above the prompt stays on
// screen until the next instruction ends.
const last = atom({ plugin: 'token-meter', key: 'last' } as const, null)
// The session's running token total; session state survives mod reloads.
const total = atom({ plugin: 'token-meter', key: 'total' } as const, { input: 0, output: 0 })
// The plan limits' line, shown second.
const limits = atom({ plugin: 'token-meter', key: 'limits' } as const, null)

const SEP = '   │  '
const KST = 9 * 3600 * 1000
const LIMIT_NAMES: Record<string, string> = { five_hour: '5시간', seven_day: '주간' }

// 52 -> 52, 15,490 -> 15.5K, 197,240 -> 197K, 6,529,898 -> 6.53M
const short = (n: number) => {
  if (n < 1000) return String(n)
  if (n < 1_000_000) {
    const k = n / 1000
    return `${k < 100 ? Number(k.toFixed(1)) : Math.round(k)}K`
  }
  return `${Number((n / 1_000_000).toFixed(2))}M`
}

// A ten-cell bar for a percentage, e.g. 20 -> ▰▰▱▱▱▱▱▱▱▱.
const bar = (percent: number) => {
  const filled = Math.max(0, Math.min(10, Math.round(percent / 10)))
  return '▰'.repeat(filled) + '▱'.repeat(10 - filled)
}

// A reset time in Korea Standard Time: the time alone when it is today there.
const resetText = (iso: string, nowMs: number) => {
  const d = new Date(Date.parse(iso) + KST)
  const now = new Date(nowMs + KST)
  const pad = (n: number) => String(n).padStart(2, '0')
  const time = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
  const isToday =
    d.getUTCFullYear() === now.getUTCFullYear() &&
    d.getUTCMonth() === now.getUTCMonth() &&
    d.getUTCDate() === now.getUTCDate()
  return isToday ? time : `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${time}`
}

export const register: Register = on => {
  let turn = empty()
  // The session cost when the instruction began, to show what it alone cost.
  let costAtStart: number | undefined

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      turn = empty()
      costAtStart = undefined
      try {
        costAtStart = (await $.session.usage()).cost?.usd
      } catch {
        // no cost ledger: the instruction's cost is left out
      }
    }
    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    const result = yield* next(e)
    const u: TurnUsage | null = result.usage
    if (u) {
      turn.input += u.input_tokens
      turn.cacheRead += u.cache_read_input_tokens
      turn.cacheWrite += u.cache_creation_input_tokens
      turn.output += u.output_tokens
      turn.requests += 1
    }
    return result
  })

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    if (turn.requests === 0) return result

    const inputAll = turn.input + turn.cacheRead + turn.cacheWrite
    const sum = await update($, total, t => ({ input: t.input + inputAll, output: t.output + turn.output }))

    let usd: number | undefined
    let limitLine: string | null = null
    try {
      const usage = await $.session.usage()
      usd = usage.cost?.usd
      const nowMs = await $.clock.now()
      const parts = usage.rateLimits.map(r => {
        const name = LIMIT_NAMES[r.kind] ?? r.kind
        const reset = r.resetsAt ? `   ↻ ${resetText(r.resetsAt, nowMs)}` : ''
        return `${name} ${bar(r.percentUsed)} ${r.percentUsed}%${reset}`
      })
      if (parts.length > 0) limitLine = parts.join(SEP)
    } catch {
      // no usage figures: show tokens alone
    }

    const spent = usd !== undefined && costAtStart !== undefined ? Math.max(0, usd - costAtStart) : undefined
    const now = `이번  ${short(inputAll)} 입력 · ${short(turn.output)} 출력 · 요청 ${turn.requests}회` +
      (spent !== undefined ? ` · $${spent.toFixed(2)}` : '')
    const all = `누적  ${short(sum.input)} 입력 · ${short(sum.output)} 출력` +
      (usd !== undefined ? ` · $${usd.toFixed(2)}` : '')
    const line = now + SEP + all

    $.ui.status(line)
    await update($, last, () => line)
    if (limitLine !== null) await update($, limits, () => limitLine)
    return result
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const line = await read($, last)
    if (e.props.hasSurvey || line === null) return next(e)
    const limitLine = await read($, limits)

    const { Box, Text } = $.ui.resolve(e)

    // Each line holds two halves joined by SEP; laying the halves out as two
    // columns with a divider column between keeps the dividers lined up.
    const rows = [line, limitLine].filter((r): r is string => r !== null).map(r => r.split(SEP))
    const col = (key: string, cells: string[]) => (
      <Box key={key} flexDirection="column">
        {cells.map((c, i) => (
          <Text key={String(i)} dimColor size="footnote">{c}</Text>
        ))}
      </Box>
    )

    return (
      <Box flexDirection="row" columnGap="md" paddingLeft="sm">
        {col('left', rows.map(r => r[0] ?? ''))}
        {col('bar', rows.map(() => '│'))}
        {col('right', rows.map(r => r[1] ?? ''))}
      </Box>
    )
  })
}
