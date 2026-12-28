import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { Script } from 'node:vm'
import { createHash } from 'node:crypto'

const read = (path, encoding) => readFileSync(new URL(path, import.meta.url), encoding)
const order = [
  'engine', 'sound', 'tutorial', 'saves', 'resources', 'habitat', 'greenhouse', 'guide', 'gear', 'lab', 'zones', 'depth', 'tardigrades', 'quests', 'combat', 'days', 'village', 'outings', 'power', 'radar', 'hopper', 'story', 'build', 'workbench', 'interactions',
  'world', 'pause', 'movement', 'crafting', 'render', 'character',
  'upgrades', 'inventory', 'journal', 'hud', 'launch', 'demo', 'input'
]
import { execSync } from 'node:child_process'
let tag = 'dev'
try { tag = new Date().toISOString().slice(0, 10) + ' · ' + execSync('git rev-parse --short=7 HEAD').toString().trim() } catch {}
const code = 'const buildTag=' + JSON.stringify(tag) + ';' + order.map(name => read('src/' + name + '.js', 'utf8')).join('')
const template = read('src/game.html', 'utf8')
// Opaque paintings ship as JPEG (much smaller page, faster start); sprites with transparency stay PNG.
const asset = name => existsSync(new URL('assets/' + name + '.jpg', import.meta.url))
  ? 'data:image/jpeg;base64,' + read('assets/' + name + '.jpg', 'base64')
  : 'data:image/png;base64,' + read('assets/' + name + '.png', 'base64')
const game = template.replace(/data:image\/png;base64,{{(\w+)}}/g, (_, name) => asset(name)).replace(/{{(\w+)}}/g, (_, name) => name === 'scripts'
  ? code
  : read('assets/' + name + '.png', 'base64')
).replace(/\r?\n/g, '\r\n')
new Script(game.split('<script>')[1].split('</script>')[0], { filename: 'game.js' })
writeFileSync(new URL('Comet-Garden-Journey.html', import.meta.url), game)
console.log('Built Comet-Garden-Journey.html', createHash('sha256').update(game).digest('hex'))
