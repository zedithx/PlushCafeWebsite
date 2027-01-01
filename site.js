// Wake the toys, cut one out, carry the tray, turn the postcards, mend the lane. Nothing is kept, counted or sent anywhere.
const $ = (q, from = document) => from.querySelector(q), $$ = (q, from = document) => [...from.querySelectorAll(q)]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
document.documentElement.classList.add('js')

// Sound is off until somebody asks for it.
let loud = false, desk
const clips = {}, names = ['pop', 'boing', 'chime', 'coin', 'tap', 'fanfare', 'squeak', 'whoosh']
// One audio desk, opened by the press that asks for sound, so later sounds are allowed on phones too.
const fetchClip = name => clips[name] ||= fetch(`sfx/${name}.mp3`).then(r => r.arrayBuffer())
  .then(b => new Promise((ok, no) => desk.decodeAudioData(b, ok, no))).catch(() => { delete clips[name]; return null })
function play(name) {
  if (!loud || !desk) return
  if (desk.state !== 'running') desk.resume()
  fetchClip(name).then(clip => {
    if (!clip || !loud) return
    const from = desk.createBufferSource(), level = desk.createGain()
    level.gain.value = .45; from.buffer = clip; from.connect(level); level.connect(desk.destination); from.start()
  })
}
$('#sound').addEventListener('click', e => {
  loud = !loud; e.currentTarget.setAttribute('aria-pressed', loud)
  $('#sound-says').textContent = loud ? 'Sound on' : 'Sound off'
  if (!loud) return void desk?.suspend()
  const Desk = window.AudioContext || window.webkitAudioContext
  if (!Desk) return
  desk ||= new Desk(); desk.resume(); names.forEach(fetchClip); play('chime')
})

const bar = $('#bar'), solid = () => bar.classList.toggle('solid', scrollY > 40)
addEventListener('scroll', solid, { passive: true }); solid()

if ('IntersectionObserver' in window && !calm) {
  const seen = new IntersectionObserver(all => all.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
  $$('[data-rise]').forEach(el => seen.observe(el))
} else $$('[data-rise]').forEach(el => el.classList.add('seen'))

const hop = el => { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop') }
function party(where, n = 40) {
  if (calm) return
  const colours = ['#AE452F', '#3F6F55', '#E9B44C', '#F2A7B5', '#7F9BD1']
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 280
    b.className = 'bit'; b.style.cssText = `left:50%;top:45%;background:${colours[i % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px`
    where.append(b); setTimeout(() => b.remove(), 1400)
  }
}

// The café: each toy woken puts a part of the room right.
const say = ['Psst. Tap somebody.', 'One up. That’s the painting done.', 'Two up. There’s a window now.', 'Three up. There’s cake.', 'Four up. Somebody found a piano.', 'The café is open.']
const again = { duck: ['The cakes are not all for me. Officially.', 'One tea, no hurry.'], fox: ['Two sugars. I never forget a sugar.', 'Mind the wet floor.'], penguin: ['Table for one? Excellent choice.', 'I dressed for this.'], bunny: ['I made a heart in the milk.', 'Is there a nap break?'], frog: ['I know one song. Sit down.', 'Tips go in the teapot.'] }
let up = 0, bubble
function speak(toy, words) {
  bubble?.remove(); bubble = document.createElement('span'); bubble.className = 'bubble'; bubble.textContent = words; toy.append(bubble)
  const mine = bubble; setTimeout(() => mine.remove(), 3200)
}
for (const toy of $$('.toy')) {
  const name = toy.dataset.toy, img = $('img', toy); let taps = 0
  for (const face of ['open', 'happy']) new Image().src = `art/${name}-${face}.webp`
  toy.addEventListener('click', () => {
    hop(toy)
    if (toy.classList.contains('awake')) {
      const words = again[name][taps++ % 2]; img.src = `art/${name}-happy.webp`; speak(toy, words); $('#status').textContent = words; play('squeak')
      setTimeout(() => { if (up < 5) img.src = `art/${name}-open.webp` }, 1400); return
    }
    toy.classList.add('awake'); toy.setAttribute('aria-label', `Talk to the ${name}`); img.src = `art/${name}-open.webp`; speak(toy, toy.dataset.says)
    up++; $('.dust').classList.add('gone'); $$('#pips i')[up - 1].classList.add('on'); $('#room').style.setProperty('--up', up)
    $$(`#room .layer[data-at="${up}"]`).forEach((l, i) => { l.style.setProperty('--n', i); l.classList.add('in') })
    $('#status').textContent = say[up]; play(up === 5 ? 'fanfare' : 'pop')
    if (up === 5) { party($('.stage')); $('#pips').hidden = true; $('#go').hidden = false; for (const t of $$('.toy')) $('img', t).src = `art/${t.dataset.toy}-happy.webp` }
  })
}

// One picture: photographed, cut out, awake. Then it tries on hats.
const shoot = $('#shoot'), sitter = $('#sitter'), caption = $('#shoot-says'), steps = $$('#steps li')
const hello = ['The egg is a long story.', 'P.S. The real one will want to hear about this. Do the voice.', 'Shelly is real. That is the point.']; let hi = 0
$('#snap').addEventListener('click', e => {
  const snap = e.currentTarget, here = document.activeElement === snap
  snap.disabled = true; play('tap')
  shoot.classList.add('snapped'); steps[1].classList.add('on'); caption.textContent = 'Cut out, edge and all.'
  setTimeout(() => {
    shoot.classList.add('awake'); steps[2].classList.add('on'); hop(sitter); play('boing'); caption.textContent = 'Awake. Now, a hat?'
    snap.hidden = true; $('#rail').hidden = false; if (here) $('#rail button').focus({ preventScroll: true })
  }, 1300)
})
$('#turtle').addEventListener('click', () => { hop(sitter); caption.textContent = hello[hi++ % hello.length]; play('squeak') })
for (const b of $$('#rail button')) b.addEventListener('click', () => {
  const worn = $('#worn'), hat = b.dataset.hat
  $$('#rail button').forEach(o => o.setAttribute('aria-pressed', o === b))
  if (hat) {
    worn.src = `art/hat-${hat}.webp`; worn.style.width = `${b.dataset.w}%`; worn.style.bottom = `${b.dataset.y}%`; worn.hidden = false
    worn.classList.remove('drop'); void worn.offsetWidth; worn.classList.add('drop'); caption.textContent = `${b.getAttribute('aria-label')}. It fits.`
  } else { worn.hidden = true; caption.textContent = 'No hat. Also a look.' }
  hop(sitter); play('pop')
})

// The café's game, Top Heavy, in small: rows of treats come down, the toy catches one on its head, two alike squash into the next, and guests help themselves.
// Two things are the player's to time, as in the game: the plate (a treat set aside) and the party, which waits until it is started.
const treats = ['good butter', 'a cookie', 'a croissant', 'a doughnut', 'a cinnamon roll', 'a slice of cake', 'a fruit tart', 'an occasion cake'], the = t => 'the ' + treats[t - 1].replace(/^an? /, '')
const guests = ['fox', 'bunny', 'penguin', 'frog', 'duck'], firstRows = [[1, 2, 1, 2], [2, 1, 2, 1], [1, 2, 1, 2]], firstWants = [2, 3, 3, 4, 4]
// The party bar fills from guests served and from chains of squashes, a long chain far more than the same squashes one by one. A party lasts PARTY milliseconds.
const BEST = 8, TALL = 5, BEAT = 340, FULL = 10, PARTY = 6000, CHAIN = [0, 2, 5, 9], fall = $('#fall'), tower = $('#tower'), pic = t => `art/item-bake${t}.webp`
let stack, rows, seats, served, sent, made, lane, plate, meter, gala, frames = [], showing, cheered

function row() {
  const n = made++; if (firstRows[n]) return [...firstRows[n]]
  const r = Array.from({ length: 4 }, () => { const x = Math.random() * 10; return x < 3.3 ? 1 : x < 6.6 ? 2 : x < 8.8 ? 3 : 4 })
  if (r.every(t => t === r[0])) r[Math.floor(Math.random() * 4)] = r[0] % 4 + 1
  return r
}
function arrive(seat) {
  const n = sent++, free = guests.filter(g => !seats.some(s => s.who === g))
  // Only what the tower can really make, and never all three after the same thing.
  const others = seats.filter((s, k) => k !== seat).map(s => s.want), fresh = [2, 3, 3, 4, 4].filter(t => !(others[0] === t && others[1] === t))
  return { who: free[n % free.length], want: firstWants[n] || fresh[Math.floor(Math.random() * fresh.length)] }
}
// Every change is kept as a picture of the moment, and they are shown one beat apart, so it can be seen who did what.
const snap = fx => frames.push({ stack: [...stack], seats: seats.map(g => ({ ...g })), served, plate, meter, gala: gala > 0, ...fx })
const fuel = n => { if (!gala) meter = Math.min(FULL, meter + n) }
function hand(seat, at, run) {
  const g = seats[seat], grows = at > 0 && stack[at - 1] < BEST
  if (at >= 0) stack.splice(at, 1)
  if (grows) stack[at - 1]++
  served++; fuel(at < 0 ? 1 : 1 + run); const say = served === 5 ? 'Five served. Shelly has the job.' : `The ${g.who} takes ${the(g.want)}.`
  snap({ took: seat, grew: grows ? at - 1 : -1, sound: 'coin', say })
  seats[seat] = arrive(seat); snap({ seat, say })
}
function settle() {
  let chain = 0, run = 0
  for (;;) {
    let at = -1, seat = -1
    for (let i = stack.length - 1; i >= 0 && at < 0; i--) { seat = seats.findIndex(g => g.want === stack[i]); if (seat >= 0) at = i }
    if (at >= 0) { hand(seat, at, ++run); continue }
    let i = stack.length - 1; while (i > 0 && stack[i] !== stack[i - 1]) i--
    if (i > 0) {
      const t = Math.min(BEST, stack[i] + 1); stack.splice(i, 1); stack[i - 1] = t; fuel(CHAIN[Math.min(CHAIN.length, ++chain) - 1])
      snap({ squash: i - 1, sound: 'chime', say: `Two squash into ${treats[t - 1]}.` }); continue
    }
    // The biggest treat, when nobody asked for it, is shared by everybody waiting.
    at = stack.indexOf(BEST); if (at < 0) return
    stack.splice(at, 1); snap({ sound: 'fanfare', say: 'An occasion cake. Everybody has some.' }); seats.forEach((g, j) => hand(j, -1, ++run))
  }
}
function show(f) {
  $('#seats').replaceChildren(...f.seats.map((g, j) => {
    const li = document.createElement('li'), who = new Image(), want = new Image(), words = document.createElement('span')
    who.src = `art/${g.who}-${f.took === j ? 'happy' : 'open'}.webp`; want.src = pic(g.want); who.alt = want.alt = ''; want.className = 'want'
    words.className = 'sr'; words.textContent = `The ${g.who} wants ${treats[g.want - 1]}.`
    li.append(who, want, words); if (f.seat === j) li.className = 'new'; if (f.took === j) li.className = 'took'
    return li
  }))
  tower.replaceChildren(...f.stack.map((t, i) => {
    const li = document.createElement('li'), img = new Image(); img.src = pic(t); img.alt = treats[t - 1]; li.append(img)
    if (f.add && i === f.stack.length - 1) li.className = 'drop'
    if (f.squash === i || f.grew === i) li.className = 'merge'
    return li
  }))
  tower.classList.toggle('topple', !!f.topple); $('#carry').style.setProperty('--lane', lane)
  const dish = $('#plate'), on = dish.firstChild, ready = f.meter >= FULL && !f.gala
  if ((on ? +on.dataset.t : 0) !== f.plate) { const img = new Image(); img.src = pic(f.plate || 1); img.alt = ''; img.dataset.t = f.plate; dish.replaceChildren(...(f.plate ? [img] : [])) }
  dish.setAttribute('aria-label', f.plate ? `Plate: ${treats[f.plate - 1]}. Put it back on top` : 'Plate: empty. Set the top treat aside')
  $('#game').classList.toggle('gala', f.gala); if (!f.gala) $('#fill').style.width = `${f.meter / FULL * 100}%`
  $('#meter').hidden = ready; $('#throw').hidden = !ready
  $$('#ladder img').forEach((img, t) => img.classList.toggle('asked', f.seats.some(g => g.want === t + 1)))
  $('#tip').textContent = f.say; $('#served').textContent = `${f.served} served tonight`
  if (f.served >= 5 && !cheered) { cheered = true; party($('#game')); play('fanfare') }
}
function drawRows(focus) {
  const kept = fall.contains(document.activeElement)
  fall.replaceChildren(...[3, 2, 1, 0].flatMap(r => rows[r].map((t, l) => {
    const img = new Image(); img.src = pic(t); img.alt = ''
    if (r) { const far = document.createElement('span'); far.className = r === 3 ? 'far top' : 'far'; far.append(img); return far }
    const b = document.createElement('button'); b.type = 'button'; b.dataset.lane = l; b.append(img)
    b.setAttribute('aria-label', `Lane ${l + 1}: ${treats[t - 1]}`)
    return b
  })))
  if (kept) $$('button', fall)[focus]?.focus({ preventScroll: true })
}
// A ring on whatever would be taken or would squash, once the picture has caught up.
function ring() {
  const top = stack[stack.length - 1], asked = t => seats.some(g => g.want === t), any = rows[0].some(asked), pick = rows[0].findIndex(any ? asked : t => t === top)
  $$('button', fall).forEach((b, l) => b.classList.toggle('good', l === pick))
}
function step() {
  const f = frames.shift(); show(f); if (f.sound) play(f.sound)
  showing = frames.length ? setTimeout(step, f.took >= 0 ? 700 : BEAT) : 0
  if (!frames.length) ring()
}
// A new move does not wait for the last one to finish being shown.
const flush = () => { if (frames.length) { clearTimeout(showing); show(frames.pop()); frames = [] } }
const tell = () => { $('#heard').textContent = [...new Set(frames.map(f => f.say))].join(' '); step() }
function take(l) {
  flush()
  const t = rows[0][l]; let n = 1; lane = l
  if (gala > 0) {
    // A party: every treat of the kind tapped comes along, from the two nearest rows, and nothing can topple.
    n = rows[0].filter(x => x === t).length; rows[1] = rows[1].map(x => x === t ? (n++, 1 + Math.floor(Math.random() * 4)) : x)
  }
  rows.shift(); rows.push(row()); for (let i = 0; i < n; i++) stack.push(t)
  snap({ add: true, sound: 'pop', say: n > 1 ? `${n} of a kind, all at once.` : `Caught ${treats[t - 1]}.` }); settle()
  if (stack.length > TALL && !gala) { const say = 'Too tall. Nothing is lost.'; snap({ topple: true, sound: 'boing', say }); stack = []; snap({ say }) }
  drawRows(l); tell()
}
function start() {
  clearTimeout(showing); frames = []; stack = []; seats = []; served = sent = made = plate = meter = gala = 0; lane = 1; cheered = false
  for (let j = 0; j < 3; j++) seats.push(arrive())
  rows = [row(), row(), row(), row()]; snap({ say: 'Tap a lane to catch a treat.' }); drawRows(); step()
  $('#heard').textContent = 'Tap a lane to catch a treat.'
}
// A tap anywhere in a lane, from the top row down to the floor, catches that lane's bottom treat.
for (const el of [fall, $('#carry')]) el.addEventListener('click', e => {
  const b = e.target.closest('button'), r = fall.getBoundingClientRect()
  take(b ? +b.dataset.lane : Math.max(0, Math.min(3, Math.floor((e.clientX - r.left) / r.width * 4))))
})
fall.addEventListener('keydown', e => {
  const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key], b = e.target.closest('button'); if (!way || !b) return
  e.preventDefault(); $$('button', fall)[(+b.dataset.lane + way + 4) % 4].focus()
})
// The plate: the top treat is set aside on an empty one, and what lies on a full one goes back on top. Not when that would topple the tower.
$('#plate').addEventListener('click', () => {
  flush()
  const fits = stack[stack.length - 1] === plate || seats.some(g => g.want === plate)
  if (plate && stack.length >= TALL && !gala && !fits) snap({ say: 'No room on the tray yet.' })
  else if (plate) { const t = plate; stack.push(t); plate = 0; snap({ add: true, sound: 'pop', say: `Back on top: ${treats[t - 1]}.` }); settle() }
  else if (stack.length) { plate = stack.pop(); snap({ sound: 'tap', say: `Set aside: ${treats[plate - 1]}.` }); settle() }
  else snap({ say: 'Nothing to set aside yet.' })
  tell()
})
// The party waits until it is started. The tower is put in order, biggest at the bottom, and the clock only ever runs down.
$('#throw').addEventListener('click', e => {
  if (meter < FULL || gala) return
  const here = document.activeElement === e.currentTarget
  flush(); meter = 0; gala = PARTY; stack.sort((a, b) => b - a); $('#fill').style.width = '100%'
  snap({ sound: 'fanfare', say: 'Party! Tap a treat and all of its kind come.' }); settle(); tell(); party($('#game'), 24)
  if (here) $('button', fall)?.focus({ preventScroll: true })
})
setInterval(() => {
  if (!(gala > 0)) return   // it runs down whatever is tapped: a clock that waited for the pictures could be held open by tapping fast
  gala -= 100; $('#fill').style.width = `${Math.max(0, gala) / PARTY * 100}%`
  if (gala > 0) return
  flush(); gala = 0; stack.length = Math.min(stack.length, TALL - 1); snap({ say: 'The party is over.' }); tell()
}, 100)
$('#again').addEventListener('click', () => { play('whoosh'); start() })
for (let t = 1; t <= BEST; t++) new Image().src = pic(t)
start()

for (const back of $$('.postcard .back')) back.setAttribute('aria-hidden', true)
for (const card of $$('.postcard')) card.addEventListener('click', () => {
  const over = card.getAttribute('aria-pressed') !== 'true'; card.setAttribute('aria-pressed', over); play('whoosh')
  $('.front', card).setAttribute('aria-hidden', over); $('.back', card).setAttribute('aria-hidden', !over)
})

// The lane: the game's own ten works, in its own order, each with the reason somebody gave for it.
const works = [
  ['lamps', 'Get the street lamps going', 'Miss Luna has been finding her own door by smell.'],
  ['cobbles', 'Relay the cobbles', 'There is a hole outside number four with a name and a birthday.'],
  ['flowers', 'Window boxes for everyone', 'The windows are all a little bare from outside.'],
  ['bench', 'A bench that does not wobble', 'The old one threw the Captain into a hedge in March.'],
  ['postbox', 'Bring back the postbox', 'It was taken away for a lick of paint. That was nine years ago.'],
  ['bunting', 'Bunting, end to end', 'The Duchess wishes it known that she only mentioned it in passing.'],
  ['tree', 'Lights in the old tree', 'Miss Luna thinks the tree looks lonely after ten.'],
  ['fountain', 'Get the fountain running', 'It has been a very large bird bath for some time.'],
  ['clock', 'Start the clock again', 'It stopped at ten past nine. Nobody remembers which day.'],
  ['bandstand', 'Build the bandstand', 'There is a drawing of it in the café, under the till, in somebody’s best handwriting.'],
]
let built = 0
$('#mend').addEventListener('click', e => {
  const street = $('#street')
  if (built === works.length) { party(street, 60); play('fanfare'); $('#why').textContent = 'Everybody came. Nobody wanted to leave quite yet.'; e.currentTarget.textContent = 'Throw another'; return }
  if (street.offsetHeight + 280 < innerHeight) street.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' })
  $(`[data-work="${works[built][0]}"]`, street).classList.add('in'); built++
  $('#count').textContent = `${built} of ${works.length}`
  if (built < works.length) { play('pop'); e.currentTarget.textContent = works[built][1]; $('#why').textContent = works[built][2] }
  else { play('fanfare'); party(street, 60); e.currentTarget.textContent = 'Throw a party'; $('#why').textContent = 'The lane, put right. In the game it takes a little longer.' }
})
