// Wake the toys, put the café right, turn the postcards, light the lane. Nothing is kept, counted or sent anywhere.
const $ = (q, from = document) => from.querySelector(q), $$ = (q, from = document) => [...from.querySelectorAll(q)]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const say = ['Psst. Tap somebody.', 'One up. That’s the painting done.', 'Two up. There’s a window now.', 'Three up. There’s cake.', 'Four up. Somebody found a piano.', 'The café is open!']
const again = { duck: ['The cakes are not all for me. Officially.', 'One tea, no hurry.'], fox: ['Two sugars. I never forget a sugar.', 'Mind the wet floor.'], penguin: ['Table for one? Excellent choice.', 'I dressed for this.'], bunny: ['I made a heart in the milk.', 'Is there a nap break?'], frog: ['I know one song. Sit down.', 'Tips go in the teapot.'] }

const hop = el => { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop') }
let up = 0, bubble
function speak(toy, words) {
  bubble?.remove(); bubble = document.createElement('span'); bubble.className = 'bubble'; bubble.textContent = words; toy.append(bubble)
  const mine = bubble; setTimeout(() => mine.remove(), 3200)
}
function party(room) {
  if (calm) return
  const colours = ['#AE452F', '#3F6F55', '#E9B44C', '#F2A7B5', '#7F9BD1']
  for (let i = 0; i < 34; i++) {
    const b = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 260
    b.className = 'bit'; b.style.cssText = `left:50%;top:45%;background:${colours[i % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px`
    room.append(b); setTimeout(() => b.remove(), 1400)
  }
}
for (const toy of $$('.toy')) {
  const name = toy.dataset.toy, img = $('img', toy); let taps = 0
  for (const face of ['open', 'happy']) new Image().src = `art/${name}-${face}.webp`
  toy.addEventListener('click', () => {
    hop(toy)
    if (toy.classList.contains('awake')) {
      const words = again[name][taps++ % 2]; img.src = `art/${name}-happy.webp`; speak(toy, words); $('#status').textContent = words
      setTimeout(() => { img.src = `art/${name}-open.webp` }, 1400); return
    }
    toy.classList.add('awake'); toy.setAttribute('aria-label', `Talk to the ${name}`); img.src = `art/${name}-open.webp`; speak(toy, toy.dataset.says)
    up++; $('.dust').classList.add('gone')
    $$(`#room .layer[data-at="${up}"]`).forEach((l, i) => { l.style.setProperty('--n', i); l.classList.add('in') })
    $('#status').textContent = say[up]
    if (up === 5) { party($('.stage')); for (const t of $$('.toy')) { const i = $('img', t); i.src = `art/${t.dataset.toy}-happy.webp` } }
  })
}

const lines = ['P.S. The real one will want to hear about this. Do the voice.', 'The egg is a long story.', 'Meet Shelly. Shelly is real.']; let line = 0
$('#turtle').addEventListener('click', e => { hop(e.currentTarget); $('#turtle-says').textContent = lines[line++ % lines.length] })

for (const card of $$('.postcard')) card.addEventListener('click', () => {
  const over = card.getAttribute('aria-pressed') !== 'true'; card.setAttribute('aria-pressed', over)
  $('.front', card).setAttribute('aria-hidden', over); $('.back', card).setAttribute('aria-hidden', !over)
})

$('#mend').addEventListener('click', e => {
  const lit = $('#street .layer:last-child').classList.contains('in')
  $$('#street .layer').slice(1).forEach((l, i) => { l.style.setProperty('--n', lit ? 0 : i * 1.6); l.classList.toggle('in', !lit) })
  e.currentTarget.textContent = lit ? 'Light the lane' : 'Do it again'
})
