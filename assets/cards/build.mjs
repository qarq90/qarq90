// Builds the borderless two-column project list in README.md.
// GitHub puts borders on every table, so the text is drawn as images instead.
// To change a project, edit it here and run: node assets/cards/build.mjs
import {readFileSync, writeFileSync} from 'node:fs'

const projects = [
	{id: 'tipu', name: 'Tipu', site: 'https://abdurrahmanqureshi.vercel.app/', source: 'https://github.com/qarq90/tipu', text: 'Personal portfolio styled as a classified dossier from the CIA (Creative Interface Agency) on an agent codenamed qarq90. Built with Next.js, React, TypeScript and Tailwind CSS.'},
	{id: 'snx', name: 'SnX', site: 'https://snx-qarq90.vercel.app/', source: 'https://github.com/qarq90/project_snx', text: 'Customize shirts, shoes, pants and caps in 3D. Color them, add images or text, then save the design, export it as an image or 3D file, or add it to a cart.'},
	{id: 'house-of-cards', name: 'House of Cards', site: 'https://houseofcards.vercel.app/', source: 'https://github.com/qarq90/house-of-cards', text: 'A fast card game made with Godot for Windows, Android and the browser. Empty your deck without pushing the sum over the limit, against up to three bots, or friends on your Wi-Fi in the apps.'},
	{id: 'haema', name: 'Haema', site: 'https://ichor-one.vercel.app/compatibility', source: 'https://github.com/qarq90/ichor', text: 'Connects donors, patients and blood banks. Check your eligibility to donate, explore blood group compatibility and find blood banks, with a separate admin app for staff. In active development.'},
	{id: 'dawg', name: 'Dawg', site: 'https://dawg-qarq90.vercel.app/', source: 'https://github.com/qarq90/project_dawg', text: 'A reverse engineering project of the RAWG API. Find games by genre, platform, store or release date, see their details and reviews, and keep track of the ones you want, like or own.'},
	{id: 'tile-tailor', name: 'Tile Tailor', site: 'https://tile-tailor-sa.vercel.app/', source: 'https://github.com/qarq90/tile-tailor', text: 'A client website for a Saudi Arabian business offering gypsum ceilings, flooring, tiling and renovation. Shows its services and past projects in English and Arabic, with right-to-left support.'},
	{id: 'printhub', name: 'Printhub', site: 'https://print-hub-speed.vercel.app/', source: 'https://github.com/qarq90/print-hub', text: 'Print shop management deployed in a college. Students upload documents, set up print jobs, see the cost and order stationery, while shopkeepers and admins manage the queue.'},
	{id: 'snapsh0ts', name: 'SnapSh0ts', site: 'https://snapsh0ts.vercel.app/', text: 'Discover, collect and download stock photos and videos. Search by word or color, save favorites, albums and tapes, edit photos and make collages, in a magazine layout that also fits phones.'},
	{id: 'examhub', name: 'ExamHub', source: 'https://github.com/qarq90/examhub', text: 'Students take multiple-choice tests, review their answers, compare scores on a leaderboard and open course materials, while admins create and manage the tests.'},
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

// Each column is 47% wide with a 5% gap. There must be no spaces between
// the images, or they no longer fit on one line.
const space = (width) => `<img src="assets/cards/gap.svg" alt="" width="${width}">`
const gap = space('5%')
writeFileSync(new URL('assets/cards/gap.svg', root), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 1" width="20" height="1"/>\n')

for (const [name, label, width] of [['live-site', 'Live site', 100], ['source', 'Source', 380]]) {
	save(name, width, 80, ({link}) => `<text y="28" fill="${link}" text-decoration="underline">${label}</text>`)
}

let html = ''
for (let i = 0; i < projects.length; i += 2) {
	const pair = projects.slice(i, i + 2)
	const lines = Math.max(...pair.map((project) => wrap(project.text).length))
	for (const {id, name, text} of pair) {
		if (text.length > 200) throw new Error(`${name}: ${text.length} characters`)
		save(id, 480, 86 + (lines - 1) * 28 + 14, (color) =>
			`<text y="48" font-size="26" font-weight="600" fill="${color.link}">${escape(name)}</text>` +
			wrap(text).map((line, n) => `<text y="${86 + n * 28}" fill="${color.text}">${escape(line)}</text>`).join(''))
	}
	const row = (cell) => pair.map((project, n) => cell(project, n === 0 && pair.length > 1 ? gap : '')).join('')
	html += '<p>' + [
		row(({id, name, site, source}, end) => `<a href="${site ?? source}"><img src="assets/${id}.jpg" alt="${name} screenshot" width="47%">${end}</a>`),
		row(({id, name, site, source, text}, end) => `<a href="${site ?? source}">${picture(id, `${name}: ${text}`, '47%')}${end}</a>`),
		// A project can leave out its site or source. Blank space fills the rest of
		// the left column, so the right column stays in line. It sits inside a link
		// because GitHub links any other image to its own file.
		row(({name, site, source}, end) =>
			(site ? `<a href="${site}">${picture('live-site', `${name} live site`, '9.79%')}${end && !source ? space('37.21%') + end : ''}</a>` : '') +
			(source ? `<a href="${source}">${picture('source', `${name} source`, '37.21%')}${end && !site ? space('9.79%') : ''}${end}</a>` : '')),
	].join('<br>\n') + '</p>\n\n'
}

const readme = new URL('README.md', root)
const content = readFileSync(readme, 'utf8').replace(/\r\n/g, '\n')
const start = content.indexOf('# Featured Projects\n')
const end = content.indexOf('# Collaboration\n')
if (start < 0 || end < 0) throw new Error('README headings not found')
writeFileSync(readme, content.slice(0, start) + '# Featured Projects\n\n' + html + content.slice(end))
