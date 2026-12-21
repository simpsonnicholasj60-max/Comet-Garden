import { readFileSync, writeFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { createHash } from 'node:crypto'

const read = (path, encoding) => readFileSync(new URL(path, import.meta.url), encoding)
const order = [
  'engine', 'tutorial', 'saves', 'resources', 'habitat', 'greenhouse', 'guide', 'gear', 'lab', 'zones', 'tardigrades', 'quests', 'combat', 'interactions',
  'world', 'pause', 'movement', 'crafting', 'render', 'character',
  'upgrades', 'inventory', 'hud', 'launch', 'input'
]
const code = order.map(name => read('src/' + name + '.js', 'utf8')).join('')
const template = read('src/game.html', 'utf8')
const game = template.replace(/{{(\w+)}}/g, (_, name) => name === 'scripts'
  ? code
  : read('assets/' + name + '.png', 'base64')
).replace(/\r?\n/g, '\r\n')
new Script(game.split('<script>')[1].split('</script>')[0], { filename: 'game.js' })
writeFileSync(new URL('Comet-Garden-Journey.html', import.meta.url), game)
console.log('Built Comet-Garden-Journey.html', createHash('sha256').update(game).digest('hex'))
