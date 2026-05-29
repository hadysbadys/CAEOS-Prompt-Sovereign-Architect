import type { Command } from '../../commands.js'

const providers: Command = {
  name: 'providers',
  description: 'Show provider chain status, routing metrics, and active model info',
  type: 'local-jsx',
  load: () => import('./providers.js'),
}

export default providers
