// Wake the toys, cut one out, run the counter, turn the postcards, mend the lane. Nothing is kept, counted or sent anywhere.
const $ = (q, from = document) => from.querySelector(q), $$ = (q, from = document) => [...from.querySelectorAll(q)]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
document.documentElement.classList.add('js')

// Sound is off until somebody asks for it.
let loud = false
const clips = {}
function play(name) {
  if (!loud) return
  const a = clips[name] ||= new Audio(`sfx/${name}.mp3`)
  a.currentTime = 0; a.volume = .45; a.play().catch(() => {})
}
$('#sound').addEventListener('click', e => {
  loud = !loud; e.currentTarget.setAttribute('aria-pressed', loud)
  $('#sound-says').textContent = loud ? 'Sound on' : 'Sound off'; play('chime')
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
      setTimeout(() => { img.src = `art/${name}-open.webp` }, 1400); return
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

// The counter: a small piece of the real board. Tap a maker, put two alike together, serve what is asked for.
const chains = { coffee: ['Coffee beans', 'Espresso', 'Flat white', 'Iced latte'], bake: ['Good butter', 'Cookie', 'Croissant', 'Doughnut'] }
const asked = { coffee: ['coffee beans', 'an espresso', 'a flat white', 'an iced latte'], bake: ['good butter', 'a cookie', 'a croissant', 'a doughnut'] }
const makers = { coffee: 'espresso machine', bake: 'oven' }
const guests = ['fox', 'bunny', 'penguin', 'frog', 'duck'], opening = [['coffee', 2], ['bake', 2], ['coffee', 3], ['bake', 3], ['bake', 4]]
const thanks = ['“Lovely. I’ll tell everyone.”', '“Keep the change. It is a button.”', '“No hurry,” it says, and means it.']
const board = $('#board'), serveBtn = $('#serve'), TOP = 4
const ready = on => serveBtn.setAttribute('aria-disabled', !on)
let cells, order, served = 0, turn = 0, picked = null, busy = false, drag = null

const wanted = x => x && x.c === order.c && x.n === order.n
const pair = () => cells.some((a, i) => a?.c && a.n < TOP && cells.some((b, j) => j > i && b?.c === a.c && b.n === a.n))
function hint() {
  if (busy) return
  const got = cells.some(wanted), twins = pair()
  ready(got)
  board.dataset.hint = got || twins ? '' : order.c
  $('#tip').textContent = got ? 'That’s the one. Serve it.' : twins ? 'Put two alike together.' : cells.includes(null) ? `Tap the ${makers[order.c]}.` : 'Full up. Clear the counter.'
}
function draw(fx, focus) {
  const kept = board.contains(document.activeElement)
  board.replaceChildren(...cells.map((x, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i
    if (!x) { b.className = 'spot'; b.setAttribute('aria-label', picked === null ? 'Empty square' : 'Put it here') }
    else {
      const img = new Image(); img.alt = ''; img.draggable = false
      if (x.make) { b.className = 'gen'; b.dataset.make = x.make; img.src = `art/gen-${x.make}.webp`; b.setAttribute('aria-label', `The ${makers[x.make]}. Makes ${asked[x.make][0]}.`) }
      else { b.className = 'item'; img.src = `art/item-${x.c}${x.n}.webp`; b.setAttribute('aria-label', chains[x.c][x.n - 1]); b.setAttribute('aria-pressed', picked === i) }
      b.append(img)
    }
    if (fx?.i === i) b.classList.add(fx.kind)
    const cell = document.createElement('div'); cell.className = 'cell'; cell.append(b); return cell
  }))
  if (kept && focus !== undefined) $$('button', board)[focus]?.focus({ preventScroll: true })
  hint()
}
function ask() {
  const [c, n] = opening[turn] || [Math.random() < .5 ? 'coffee' : 'bake', 2 + Math.floor(Math.random() * 3)]
  order = { c, n, guest: guests[turn++ % guests.length] }
  $('#guest').src = `art/${order.guest}-open.webp`; $('#who').textContent = `For the ${order.guest}`
  $('#what').textContent = asked[c][n - 1]; $('#want').src = `art/item-${c}${n}.webp`
}
function clear() { cells = Array(16).fill(null); cells[5] = { make: 'coffee' }; cells[10] = { make: 'bake' }
  for (const [i, c, n] of [[1, 'coffee', 1], [8, 'coffee', 1], [3, 'bake', 1], [14, 'bake', 1], [12, 'bake', 3], [7, 'coffee', 1]]) cells[i] = { c, n }
  picked = null; draw()
}
function make(i) {
  const c = cells[i].make, far = j => Math.hypot(j % 4 - i % 4, (j >> 2) - (i >> 2))
  const free = cells.flatMap((x, j) => x ? [] : [j]).sort((a, b) => far(a) - far(b) || a - b)
  picked = null
  if (!free.length) { play('tap'); return draw({ i, kind: 'nope' }, i) }
  cells[free[0]] = { c, n: 1 }; play('pop'); draw({ i: free[0], kind: 'pop' }, i)
}
function move(a, b) {
  const A = cells[a], B = cells[b]; picked = null
  if (a === b || !A) return draw()
  if (!B) { cells[b] = A; cells[a] = null; play('tap'); return draw({ i: b, kind: 'pop' }, b) }
  if (B.c === A.c && B.n === A.n && A.n < TOP) { cells[b] = { c: A.c, n: A.n + 1 }; cells[a] = null; play('chime'); return draw({ i: b, kind: 'merge' }, b) }
  play('tap'); draw({ i: b, kind: 'nope' }, a)
}
function serve(i) {
  if (busy || i < 0 || !wanted(cells[i])) return
  cells[i] = null; picked = null; served++; busy = true; play('coin')
  $('#guest').src = `art/${order.guest}-happy.webp`; hop($('#guest')); ready(false); board.dataset.hint = ''
  $('#served').textContent = `${served} served tonight`; $('#tip').textContent = thanks[(served - 1) % thanks.length]; draw()
  setTimeout(() => { busy = false; ask(); hint() }, 1500)
}
board.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return
  const i = +b.dataset.i, x = cells[i]
  if (x?.make) return make(i)
  if (picked !== null && picked !== i) return move(picked, i)
  if (x) { picked = picked === i ? null : i; play('tap'); draw(null, i) }
})
board.addEventListener('pointerdown', e => {
  const p = e.target.closest('.item'); if (drag || !p || e.button) return
  drag = { p, i: +p.dataset.i, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }
})
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y
  if (!drag.moved && Math.hypot(dx, dy) < 8) return
  drag.moved = true; drag.p.classList.add('held'); drag.p.style.transform = `translate(${dx}px,${dy}px) scale(1.18)`
})
function drop(e) {
  if (!drag || e.pointerId !== drag.id) return
  const d = drag; drag = null; if (!d.moved) return
  const under = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY)
  const square = under && under.closest('#board button')
  if (busy) draw()
  else if (under && under.closest('#ticket')) wanted(cells[d.i]) ? serve(d.i) : draw({ i: d.i, kind: 'nope' })
  else if (square) move(d.i, +square.dataset.i)
  else draw()
}
addEventListener('pointerup', drop); addEventListener('pointercancel', drop)
$('#serve').addEventListener('click', () => serve(cells.findIndex(wanted)))
$('#again').addEventListener('click', () => { play('whoosh'); clear() })
ask(); clear()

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
  $(`[data-work="${works[built][0]}"]`, street).classList.add('in'); built++
  $('#count').textContent = `${built} of ${works.length}`
  if (built < works.length) { play('pop'); e.currentTarget.textContent = works[built][1]; $('#why').textContent = works[built][2] }
  else { play('fanfare'); party(street, 60); e.currentTarget.textContent = 'Throw a party'; $('#why').textContent = 'The lane, put right. In the game it takes a little longer.' }
})
