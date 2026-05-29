import React from 'react'
import { Box, Text } from '../../ink.js'
import { Pane } from '../../components/design-system/Pane.js'
import { PressEnterToContinue } from '../../components/PressEnterToContinue.js'
import { useExitOnCtrlCDWithKeybindings } from '../../hooks/useExitOnCtrlCDWithKeybindings.js'
import { useKeybindings } from '../../keybindings/useKeybinding.js'
import {
  getProviderChainStatus,
  getRoutingHistory,
  getSessionMetrics,
  getLastWorkingFreeModel,
} from '../../services/api/providerRouter.js'
import type { CommandResultDisplay } from '../../commands.js'
import type { LocalJSXCommandCall } from '../../types/command.js'

type Props = {
  onDone: (result?: string, options?: { display?: CommandResultDisplay }) => void
}

function ProvidersScreen({ onDone }: Props) {
  useExitOnCtrlCDWithKeybindings()
  useKeybindings(
    {
      'confirm:yes': () => onDone('Provider diagnostics dismissed', { display: 'system' }),
      'confirm:no': () => onDone('Provider diagnostics dismissed', { display: 'system' }),
    },
    { context: 'Confirmation' },
  )

  const chain = getProviderChainStatus()
  const history = getRoutingHistory()
  const metrics = getSessionMetrics()
  const cachedFreeModel = getLastWorkingFreeModel()

  return (
    <Pane>
      <Box flexDirection="column">
        <Text bold>Provider Chain</Text>
        {chain.length === 0 ? (
          <Text dimColor>└ No provider chain configured (using default Anthropic SDK flow)</Text>
        ) : (
          chain.map((slot, i) => (
            <Text key={slot.name}>
              └ {slot.active ? '●' : slot.exhausted ? '✗' : slot.inCooldown ? '◌' : '○'}{' '}
              {slot.name}
              {slot.active && <Text color="green"> (active)</Text>}
              {slot.exhausted && <Text color="red"> (exhausted)</Text>}
              {slot.inCooldown && <Text color="yellow"> (cooldown)</Text>}
              {slot.failureScore > 0 && (
                <Text dimColor> failures={slot.failureScore}</Text>
              )}
            </Text>
          ))
        )}
      </Box>

      <Box flexDirection="column" marginTop={1}>
        <Text bold>Session Metrics</Text>
        <Text>└ Total requests: {metrics.totalRequests}</Text>
        <Text>└ Successful: {metrics.successCount}</Text>
        <Text>
          └ Success rate:{' '}
          {metrics.totalRequests > 0
            ? `${Math.round((metrics.successCount / metrics.totalRequests) * 100)}%`
            : 'N/A'}
        </Text>
        <Text>└ Free model fallbacks: {metrics.freeModelFallbackCount}</Text>
        <Text>└ Provider rotations: {metrics.providerRotationCount}</Text>
        <Text>
          └ Cached free model:{' '}
          {cachedFreeModel ? (
            <Text color="green">{cachedFreeModel}</Text>
          ) : (
            <Text dimColor>none</Text>
          )}
        </Text>
      </Box>

      {Object.keys(metrics.modelSuccessCounts).length > 0 && (
        <Box flexDirection="column" marginTop={1}>
          <Text bold>Per-Model Stats</Text>
          {Object.entries(metrics.modelSuccessCounts)
            .sort(([, a], [, b]) => b - a)
            .map(([model, count]) => {
              const totalMs = metrics.modelLatencyTotals[model] ?? 0
              const avgMs = count > 0 ? Math.round(totalMs / count) : 0
              return (
                <Text key={model}>
                  └ {model}: {count} success{count !== 1 ? 'es' : ''}, avg {avgMs}ms
                </Text>
              )
            })}
        </Box>
      )}

      {history.length > 0 && (
        <Box flexDirection="column" marginTop={1}>
          <Text bold>Routing History</Text>
          {history.map((event, i) => {
            const time = new Date(event.timestamp).toLocaleTimeString()
            return (
              <Text key={i}>
                └ [{time}] {event.from} → {event.to}{' '}
                <Text dimColor>({event.reason})</Text>
              </Text>
            )
          })}
        </Box>
      )}

      <Box marginTop={1}>
        <PressEnterToContinue />
      </Box>
    </Pane>
  )
}

export const call: LocalJSXCommandCall = (onDone, _context, _args) => {
  return Promise.resolve(<ProvidersScreen onDone={onDone} />)
}
