function DOM(){var i=function(_,v){return v===typeof _},s=null,o=function(_){
return!i(_,'undefined')&&s!==_},g='insertBefore',r=function(_,v){return o(_)&&
i(o(v)?v:_[g],'function')},a=arguments,m=a[0],t=a.length,e=1<t&&r(a[1])?a[1]:s,
n=2<t&&r(a[2])?a[2]:s,y=a[t-1];return 0<t&&5>t&&o(m)&&i(m,'string')?m=
document.createElement(m):s,r(m)?((1<t&&r(y,y)?y(m):s),(o(e)?e[g](m,n):s),m):s;}
function DOMText(a){return document.createTextNode(a)}

function popularSet(list, comparator) {
	const result = { popular: [], count: 0 }
	for (const element of list) {
		if (comparator(element) > result.count) {
			result.popular = [element]
			result.count = comparator(element)
		}
		else if (comparator(element) === result.count) {
			result.popular.push(element)
		}
	}
	return result
}

function prettyList(list) {
	if (list.length === 0) {
		return ''
	}
	else if (list.length === 1) {
		return list[0]
	}
	else {
		return `${list.slice(0,-1).join(', ')} and ${list[list.length-1]}`
	}
}

function comparAttr(a,b, attribute) {
	return a[attribute] > b[attribute]? 1 : b[attribute] > a[attribute]? -1 : 0
}

function comparArray(a,b,attribute) {
	return a[attribute].length > b[attribute].length? 1 : b[attribute].length > a[attribute].length? -1 : 0
}

function run(plainJson) {
	const main = document.getElementsByTagName('main')[0]
	const jason = preprocessData(plainJson)

	chartView(jason, main)
	legendView(jason, main)
	overView(jason, main)
	directorListView(jason, main)
	countryListView(jason, main)
	visitListView(jason, main)
	movieListView(jason, main)
}

function listView(main, items, title, isValidFunc, listItemNumFunc, listItemNameFunc, listItemPopupFunc, sortFuncMap) {
	let sortButtonsContainer = null
	DOM('h2', main, (h2) => {
		DOM(DOMText(`${title} `), h2)
		DOM('small', h2, (small) => {
			small.innerHTML = 'sort by '
			sortButtonsContainer = DOM('span', small)
		})
	})
	const domList = DOM('ol', main)
	const domDetails = domList.getElementsByTagName('detail')
	const domButtons = domList.getElementsByTagName('button')
	const domSortButtons = sortButtonsContainer.getElementsByTagName('button')
	const sortFns = []
	for (const key of Object.keys(sortFuncMap)) {
		DOM('button', sortButtonsContainer, (sortButton) => {
			sortButton.innerHTML = key
			const sortFn = function() {
				domList.innerHTML = ''
				items.sort(sortFuncMap[key])
				// for (const item of items) {}
				items.forEach(function(item) {
					if(isValidFunc(item) === 0) {
						return
					}
					DOM('li', domList, (li) => {
						li.innerHTML = '' +
							`<button>${listItemNumFunc(item)} <arrow></arrow></button> ` +
							`<info><inline-bar style="width: ${isValidFunc(item)*3}px">${listItemNameFunc(item)}</inline-bar></info>` +
							`<detail>${listItemPopupFunc(item)}</detail>`
						// Only one item expanded at a time.
						const currentButton = li.getElementsByTagName('button')[0]
						const currentDetail = li.getElementsByTagName('detail')[0]
						currentDetail.style.display = 'none'
						currentButton.addEventListener('click', function() {
							if(currentDetail.style.display === 'none') {
								for(var i = 0; i < domDetails.length; ++i) {
									domDetails[i].style.display = 'none'
									domButtons[i].classList = ''
								}
								currentDetail.style.display = 'block'
								currentButton.classList = 'active'
							}
							else {
								currentDetail.style.display = 'none'
								currentButton.classList = ''
							}
						})
					})
				})
				for (const domSortButton of domSortButtons) {
					domSortButton.classList = ''
				}
				sortButton.classList = 'active'
			};
			sortFns.push(sortFn)
			sortButton.addEventListener('click', sortFn)
		})
	}
	sortFns[0]()
}

function preprocessData(jason){
	window.margin = {top: 30, right: 30, bottom: 30, left: 40}
	window.SPINE_COUNT = 1178 // 1178,397 non-spine movies
	window.VISIT_COUNT = Math.ceil(Math.sqrt(Object.keys(jason.visits).length)) + 2
	window.width = SPINE_COUNT*2 - margin.left - margin.right
	window.height = 600 - margin.top - margin.bottom
	window.bin_width = width/SPINE_COUNT
	window.bin_height = height/VISIT_COUNT
	jason.stats = { directorsCount: 0, visitsCount: 0, moviesCount: 0, countriesCount: 0 }
	for (const director of jason.directors) {
		director.movies = []
	}
	for (const country of jason.countries) {
		country.movies = []
	}
	jason.movie_list = []
	for (const spineNumber of Object.keys(jason.movies)) {
		let movie = jason.movies[spineNumber]
		movie.directors = jason.movies[spineNumber].director.map(function(d){ return jason.directors[d] })
		movie.directors.forEach(function(d){ d.movies.push(movie) })
		movie.countries = jason.movies[spineNumber].country.map(function(c){ return jason.countries[c] })
		movie.countries.forEach(function(c){ c.movies.push(movie) })
		movie.bagged = 0
		movie.mentioned = 0
		movie.visitors = []
		movie.length = 0
		movie.spine_number = parseInt(spineNumber)
		movie.x0 = movie.spine_number * bin_width
		jason.movie_list.push(movie)
	}
	jason.visit_list = []
	for (const key of Object.keys(jason.visits)) {
		let visit = jason.visits[key]
		let movieMap = {}
		for (const sn of visit.spines_bagged) {
			jason.movies[sn].bagged++
			jason.movies[sn].visitors.push(visit)
			jason.movies[sn].length++
			movieMap[sn] = jason.movies[sn]
		}
		for (const sn of visit.spines_mentioned) {
			jason.movies[sn].mentioned++
			jason.movies[sn].visitors.push(visit)
			jason.movies[sn].length++
			movieMap[sn] = jason.movies[sn]
		}
		visit.all_movies = []
		for (const sn of Object.keys(movieMap)) {
			visit.all_movies.push(movieMap[sn])
		}
		visit.date = key
		visit.bagged = visit.spines_bagged.map(function(sn){ jason.movies[sn] })
		visit.mentioned = visit.spines_mentioned.map(function(sn){ jason.movies[sn] })
		jason.visit_list.push(visit)
		if (visit.all_movies.length > 0) {
			jason.stats.visitsCount++
		}
	}
	for (const director of jason.directors) {
		if (director.movies.length > 0) {
			jason.stats.directorsCount++
		}
		director.movies.sort(function(a,b){ return (a.year > b.year) ? 1 : ((b.year > a.year) ? -1 : 0) })
	}
	for (const country of jason.countries) {
		if (country.movies.length > 0) {
			jason.stats.countriesCount++
		}
		country.movies.sort(function(a,b){ return (a.year > b.year) ? 1 : ((b.year > a.year) ? -1 : 0) })
	}
	for (const movie of jason.movie_list) {
		if (movie.bagged > 0 || movie.mentioned > 0) {
			jason.stats.moviesCount++
		}
	}
	return jason
}

var barOnHover = null
function legendView(jason, main) {
	barOnHover = function(spine) {
		let movie = jason.movies[spine]
		let barInfo = document.getElementsByClassName('bar-info')[0]
		barInfo.innerHTML = '#'+movie.spine_number+': <cite>'+movie.title+'</cite>. '+
			'Directed by '+prettyList(movie.directors.map(function(d){return d.name}))+'. '+movie.year+'. <a href="https://criterion.com/'+movie.url+'">Criterion link</a>.<br/>'+ prettyList(movie.visitors.map(function(v){ return '<cite class="'+(v.spines_bagged.indexOf(movie.spine_number)==-1?'data2':'data1')+'"><a href="https://youtu.be/'+v.url+'">'+v.visitor+'</a></cite>' }))+'.'
	}

	DOM('div', main, div => {
		div.setAttribute('class', 'chart-helper')
		DOM('detail', div, barInfo => {
			barInfo.setAttribute('class', 'bar-info')
		})
		DOM('div', div, (legend) => {
			legend.setAttribute('class', 'legend')
			DOM('strong', legend, strong => strong.innerHTML = 'Legend')
			DOM('div', legend, (div) => {
				DOM('box', div, box => box.classList = 'data1-background')
				DOM(DOMText('movies bagged'), div)
			})
			DOM('div', legend, (div) => {
				DOM('box', div, box => box.classList = 'data2-background')
				DOM(DOMText('movies mentioned'), div)
			})
			DOM('div', legend, text => text.innerHTML = 'Hover over bars for more info')
		})
	})
}

function chartView(jason, parent) {
	DOM('chart', parent, (chart) => {
		let yAxisTicks = ''
		for(let i = 0; i < VISIT_COUNT; ++i) {
			yAxisTicks += ''+
				`<g class="tick" opacity="1" transform="translate(0,${height * (1 - i / VISIT_COUNT)})">` +
					'<line x2="-6"></line>'+
					`<text x="-9" y="5">${i}</text>` +
				'</g>'
		}

		let svg1 = ''+
			`<svg width="${margin.left}" height="${height + margin.top + margin.bottom}">` +
				`<g transform="translate(29, ${margin.top})">` +
					'<g class="axis" fill="none" text-anchor="end">' +
						`<path class="domain" d="M0,${height}H0.5V${height / VISIT_COUNT}H0"></path>` +
						yAxisTicks +
					'</g>'+
				'</g>'+
			'</svg>'

		chart.innerHTML = svg1

		let xAxisTicks = ''
		let xAxisMax = SPINE_COUNT/100
		for(let i = 0; i < xAxisMax; i++) {
			xAxisTicks += ''+
			`<g class="tick" opacity="1" transform="translate(${width * i / (xAxisMax - 1)},0)">` +
				'<line y2="6"></line>'+
				`<text y="9" dy="0.71em">${i * 100}</text>` +
			'</g>'
		}

		let bars = ''
		for (const movie of jason.movie_list) {
			bars += ''+
				`<g id="bar-'+movie.spine_number+'" class="bar" transform="translate(${movie.x0},${height - movie.length * bin_height})" onmouseover="barOnHover('${movie.spine_number}')">`+
					`<rect class="data2" transform="translate(0,0)" width="${bin_width}" height="${movie.mentioned * bin_height}"></rect>`+
					`<rect class="data1" transform="translate(0,${movie.mentioned * bin_height})" width="${bin_width}" height="${movie.bagged * bin_height}"></rect>`+
				'</g>'
		}

		DOM('div', chart, (div) => {
			div.innerHTML = ''+
				`<svg id="chart" width="${width + margin.right}" height="${height + margin.top + margin.bottom}">`+
					`<g transform="translate(${margin.left / 12},${margin.top})">`+
						bars+
						`<g class="axis" transform="translate(0,${height})" fill="none" text-anchor="middle">`+
							`<path class="domain" d="M0.5,6V0.5H${width}V0"></path>`+
							xAxisTicks+
						'</g>'+
					'</g>'+
				'</svg>'
		})
	})
}

function overView(jason, main) {
	const movies = popularSet(jason.movie_list, function(m){ return m.length })
	const directors = popularSet(jason.directors, function(d){ return d.movies.length })
	const countries = popularSet(jason.countries, function(c){ return c.movies.length })
	const i18n = {
		moviesCount: (movies.popular.length > 1) ? 'movies' : 'movie',
		moviesBe: (movies.popular.length > 1) ? 'are' : 'is',
		moviesList: prettyList(movies.popular.map(function(m){ return `<cite class="active">${m.title}</cite>` })),
		apiece: (movies.popular.length > 1) ? ' apiece' : '',
		director: (directors.popular.length > 1) ? 'directors' : 'director',
		directorsBe: (directors.popular.length > 1) ? 'are' : 'is',
		directorsList: prettyList(directors.popular.map(function(d){ return `<span class="active">${d.name}</span>` })),
		country: (countries.popular.length > 1) ? 'countries' : 'country',
		countriesBe: (countries.popular.length > 1) ? 'are' : 'is',
		countriesList: prettyList(countries.popular.map(function(c){ return `<span class="active">${c.name}</span>` })),
		each: (countries.popular.length > 1) ? ' each' : ''
	}
	DOM('p', main, (p) => {
		p.innerHTML = 'The aim of this page is to easily visualize the movie tastes of the various visitors of the <a href="https://www.criterion.com/">Criterion Collection</a>\'s closet, as seen in <a href="https://www.youtube.com/playlist?list=PLFk8lnn1nEEID1NNh7vCZuU5Y4r2YrheR">this video series</a>. The chart above shows each movie picked, in Criterion spine # order, against the number of times they were picked, while the interactive lists below expose the dataset.'
	})
	DOM('p', main, (p) => {
		p.innerHTML = `There have been <span class="active">${jason.stats.visitsCount}</span> visits to the Criterion closet, from which <span class="active">${jason.stats.moviesCount}</span> unique films by <span class="active">${jason.stats.directorsCount}</span> unique directors in <span class="active">${jason.stats.countriesCount}</span> unique countries have been picked up/discussed.`
	})
	DOM('p', main, (p) => {
		p.innerHTML = `${i18n.moviesList} ${i18n.moviesBe} the most popular ${i18n.moviesCount} among closet visitors, with <span class="active">${movies.count}</span> baggings/mentions${i18n.apiece}.`
	})
	DOM('p', main, (p) => {
		p.innerHTML = `${i18n.directorsList} ${i18n.directorsBe} the most popular ${i18n.director}, with <span class="active">${directors.count}</span> baggings/mentions.`
	})
	DOM('p', main, (p) => {
		p.innerHTML = `The ${i18n.country} from which the most movies are bagged/mentioned ${i18n.countriesBe} ${i18n.countriesList} (<span class="active">${countries.count}</span> movies${i18n.each}).`
	})
}

function directorListView(jason, main) {
	return listView(
		main,
		jason.directors,
		'Director List',
		function(it) { return it.movies.length },
		function(it) { return it.movies.length },
		function(it) { return it.name },
		function(it) { return prettyList(it.movies.map(function(m){ return `<cite>${m.title}</cite> (${m.year})` }))+'.' },
		{
			'variety':function(a,b) {
				let v = comparArray(b,a,'movies')
				if (v === 0) {
					v = comparAttr(a,b,'name')
				}
				return v
			},
			'alphabetically':function(a,b) { return comparAttr(a,b,'name') }
		}
	)
}

function countryListView(jason, main) {
	return listView(
		main,
		jason.countries,
		'Country List',
		function(it) { return it.movies.length },
		function(it) { return it.movies.length },
		function(it) { return it.name },
		function(it) { return prettyList(it.movies.map(function(m){ return `<cite>${m.title}</cite> (${m.year})` }))+'.' },
		{
			'popularity': function(a,b) {
				let v = comparArray(b,a,'movies')
				if (v === 0) {
					v = comparAttr(a,b,'name')
				}
				return v
			},
			'alphabetically': function(a,b) { return comparAttr(a,b, 'name') }
		}
	)
}

function visitListView(jason, main) {
	return listView(
		main,
		jason.visit_list,
		'Visit List',
		function(it) { return it.all_movies.length },
		function(it) { return it.date },
		function(it) { return it.visitor },
		function(it) {
			const movieList = prettyList(it.all_movies.map(function(m){ return `<cite class="${it.spines_bagged.indexOf(m.spine_number) === -1 ? 'data2' : 'data1'}">${m.title}</cite>` }))+'.'
			return `<a href="https://youtu.be/${it.url}">Video link</a>.<br/>${movieList}${it.notes.length > 0 ? '<hr/>' + it.notes : ''}`
		},
		{
			'date': function(a,b) { return comparAttr(a,b, 'date') },
			'alphabetically': function(a,b) { return comparAttr(a,b, 'visitor') },
			'greediness': function(a,b) {
				let v = comparArray(b,a,'all_movies')
				if (v === 0) {
					v = comparAttr(a,b,'name')
				}
				return v
			}
		}
	)
}

function movieListView(jason, main) {
	return listView(
		main,
		jason.movie_list,
		'Movie List',
		function(it) { return it.visitors.length },
		function(it) { return `<list-num>${it.spine_number}</list-num>` },
		function(it) { return `<cite>${it.title}</cite>` },
		function(it) {
			const directorList = prettyList(it.directors.map(function(d){return d.name}))
			const visitorList = prettyList(it.visitors.map(function(v){ return `<cite class="${v.spines_bagged.indexOf(it.spine_number) === -1 ? 'data2' : 'data1'}">${v.visitor}</cite>` }))
			return `Directed by ${directorList}. ${it.year}. <a href="https://criterion.com/${it.url}">Criterion link</a>.<br/>${visitorList}.`
		},
		{
			'spine #': function(a,b) { return comparAttr(a,b,'spine_number') },
			'popularity': function(a,b) {
				let v = comparArray(b,a,'visitors')
				if (v === 0) {
					v = comparAttr(a,b,'spine_number')
				}
				return v
			},
			'alphabetically': function(a,b) { return comparAttr(a,b,'title') }
		}
	)
}
