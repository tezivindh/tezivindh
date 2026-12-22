import { writeFileSync } from 'node:fs'

const response = await fetch('https://github.com/users/tezivindh/contributions')
if (!response.ok) throw Error(String(response.status))
const html = await response.text()
const days = [...html.matchAll(/data-date="([\d-]+)"[^>]*data-level="([0-4])"/g)]
  .map(([,date,level]) => ({date, level:Number(level)}))
  .sort((a,b) => a.date.localeCompare(b.date))
if (days.length < 365) throw Error('Incomplete contribution calendar')

const palette = ['#233047','#125962','#0e9287','#38d9ae','#b3f887']
const active = days.filter(d => d.level)
const offset = new Date(days[0].date).getUTCDay()
const x = i => 22 + 16 * Math.floor((i + offset)/7)
const cells = days.map(({level},i) =>
  `<rect x="${x(i)}" y="${96 + 16*((i+offset)%7)}" width="13" height="13" rx="3" fill="${palette[level]}"/>`)
const coins = days.flatMap(({level},i) => {
  if (!level || days.slice(Math.max(0,i-6),i).some((d,j) =>
    d.level && x(Math.max(0,i-6)+j) === x(i))) return []
  const t = (x(i)-22)/(x(days.length-1)-22)
  return [`<circle cx="${x(i)+6}" cy="78" r="5" fill="#ffd166"><animate attributeName="opacity" values="1;0" calcMode="discrete" keyTimes="0;${Math.max(.01,t*.95)}" dur="14s" repeatCount="indefinite"/></circle>`]
})
writeFileSync('journey.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x(days.length-1)+36} 224">
<rect width="100%" height="100%" fill="#101827" rx="16"/>
<g font-family="monospace" font-size="15" fill="#b3f887">
<text x="22" y="32">${active.length} active days</text>
<text x="97%" y="32" text-anchor="end" fill="#cad6eb">${days[0].date} — ${days.at(-1).date}</text></g>
${cells.join('\n')}
${coins.join('\n')}
<g><animateTransform attributeName="transform" type="translate" values="28 76;${x(days.length-1)+6} 76;${x(days.length-1)+6} 76" keyTimes="0;.95;1" dur="14s" repeatCount="indefinite"/>
<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur=".5s" repeatCount="indefinite"/>
<path fill="#63e6ff" d="M-10 -9h8v-5h4v5h8v4h3v10h-3v4H6v4H2V9h-5v4h-4V9h-4V5h-2V-5h3Z"/>
<rect x="-7" y="-5" width="16" height="10" rx="3" fill="#101827"/>
<path stroke="white" stroke-width="3" d="M-2 -2v4M5 -2v4"/></g></g></svg>\n`)
