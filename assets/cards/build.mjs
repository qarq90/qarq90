// Builds the borderless two-column project list in README.md.
// GitHub puts borders on every table, so the text is drawn as images instead.
// To change a project, edit it here and run: node assets/cards/build.mjs
import {readFileSync, writeFileSync} from 'node:fs'

const projects = [
	{id: 'snx', name: 'SnX', subtitle: '3D Outfit Customizer', site: 'https://snx-qarq90.vercel.app/', source: 'https://github.com/qarq90/project_snx', text: 'Customize shirts, shoes, pants and caps in 3D. Color them, add images or text, then save the design, export it as an image or 3D file, or add it to a cart.'},
	{id: 'house-of-cards', name: 'House of Cards', subtitle: 'Strategic Card Game', site: 'https://houseofcards.vercel.app/', source: 'https://github.com/qarq90/house-of-cards', text: 'A strategy card game with a custom 100-card deck. Race up to three bots to empty your deck without pushing the running total over the limit. Includes a simulation mode.'},
	{id: 'haema', name: 'Haema', subtitle: 'Blood Management Platform', site: 'https://ichor-one.vercel.app/compatibility', source: 'https://github.com/qarq90/ichor', text: 'Connects donors, patients and blood banks. Check your eligibility to donate, explore blood group compatibility and find blood banks, with a separate admin app for staff. In active development.'},
	{id: 'dawg', name: 'Dawg', subtitle: 'Video Game Discovery', site: 'https://dawg-qarq90.vercel.app/', source: 'https://github.com/qarq90/project_dawg', text: 'Find games by genre, platform, store or release date, see their screenshots, system requirements and reviews, and keep track of the ones you want, like or own.'},
	{id: 'tile-tailor', name: 'Tile Tailor', subtitle: 'Interior Decoration Business Site', site: 'https://tile-tailor-sa.vercel.app/', source: 'https://github.com/qarq90/tile-tailor', text: 'A client website for a Saudi Arabian business offering gypsum ceilings, flooring, tiling and renovation. Shows its services and past projects in English and Arabic, with right-to-left support.'},
	{id: 'printhub', name: 'Printhub', subtitle: 'Print Shop Management', site: 'https://print-hub-speed.vercel.app/', source: 'https://github.com/qarq90/print-hub', text: 'Print shop management deployed in a college. Students upload documents, set up print jobs, see the cost and order stationery, while shopkeepers and admins manage the queue.'},
	{id: 'snapsh0ts', name: 'SnapSh0ts', subtitle: 'Media Finder', site: 'https://snapsh0ts.vercel.app/', text: 'Discover, collect and download photos and videos, with a single search across both and light and dark themes.'},
]

const themes = {
	light: {text: '#1f2328', link: '#0969da'},
	dark: {text: '#f0f6fc', link: '#4493f8'},
}
const root = new URL('../../', import.meta.url)
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

const wrap = (text, limit = 50) => text.split(' ').reduce((lines, word) => {
	const last = lines[lines.length - 1]
	if (last && last.length + word.length < limit) lines[lines.length - 1] = `${last} ${word}`
	else lines.push(word)
	return lines
}, [])

const save = (name, width, height, draw) => {
	for (const [theme, colors] of Object.entries(themes)) {
		writeFileSync(new URL(`assets/cards/${name}-${theme}.svg`, root),
			`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif" font-size="20">${draw(colors)}</svg>\n`)
	}
}

const picture = (name, alt, width) =>
	`<picture><source media="(prefers-color-scheme: dark)" srcset="assets/cards/${name}-dark.svg"><img src="assets/cards/${name}-light.svg" alt="${escape(alt)}" width="${width}"></picture>`

// Each column is 48.5% wide with a 2% gap. There must be no spaces between
// the images, or they no longer fit on one line.
const gap = '<img src="assets/cards/gap.svg" alt="" width="2%">'
writeFileSync(new URL('assets/cards/gap.svg', root), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 1" width="20" height="1"/>\n')

for (const [name, label, width] of [['live-site', 'Live site', 100], ['source', 'Source', 380]]) {
	save(name, width, 34, ({link}) => `<text y="22" fill="${link}" text-decoration="underline">${label}</text>`)
}

let html = ''
for (let i = 0; i < projects.length; i += 2) {
	const pair = projects.slice(i, i + 2)
	const lines = Math.max(...pair.map((project) => wrap(project.text).length))
	for (const {id, name, subtitle, text} of pair) {
		if (text.length > 200) throw new Error(`${name}: ${text.length} characters`)
		save(id, 480, 104 + (lines - 1) * 28 + 14, (color) =>
			`<text y="34" font-size="26" font-weight="600" fill="${color.link}">${escape(name)}</text>` +
			`<text y="66" font-weight="600" fill="${color.text}">${escape(subtitle)}</text>` +
			wrap(text).map((line, n) => `<text y="${104 + n * 28}" fill="${color.text}">${escape(line)}</text>`).join(''))
	}
	const row = (cell) => pair.map((project, n) => cell(project, n === 0 && pair.length > 1 ? gap : '')).join('')
	html += '<p>' + [
		row(({id, name, site}, end) => `<a href="${site}"><img src="assets/${id}.jpg" alt="${name} screenshot" width="48.5%">${end}</a>`),
		row(({id, name, subtitle, site, text}, end) => `<a href="${site}">${picture(id, `${name}: ${subtitle}. ${text}`, '48.5%')}${end}</a>`),
		row(({name, site, source}, end) => `<a href="${site}">${picture('live-site', `${name} live site`, '10.1%')}</a>` +
			(source ? `<a href="${source}">${picture('source', `${name} source`, '38.4%')}${end}</a>` : '')),
	].join('<br>\n') + '</p>\n\n'
}

const readme = new URL('README.md', root)
const content = readFileSync(readme, 'utf8').replace(/\r\n/g, '\n')
const start = content.indexOf('# Featured Projects\n')
const end = content.indexOf('# Collaboration\n')
if (start < 0 || end < 0) throw new Error('README headings not found')
writeFileSync(readme, content.slice(0, start) + '# Featured Projects\n\n' + html + content.slice(end))
