const links = [...document.querySelectorAll('.album a')]
const dialog = document.querySelector('dialog')
const large = document.querySelector('#large')
const counter = document.querySelector('output')
let current = 0

function show(index) {
  current = (index + links.length) % links.length
  const link = links[current]
  large.src = link.href
  large.alt = link.querySelector('img').alt
  counter.textContent = (current + 1) + ' / ' + links.length
}

links.forEach((link, index) => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || !dialog.showModal) return
  event.preventDefault()
  show(index)
  dialog.showModal()
}))
document.querySelector('#prev').onclick = () => show(current - 1)
document.querySelector('#next').onclick = () => show(current + 1)
document.querySelector('#close').onclick = () => dialog.close()
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') show(current + 1)
  if (event.key === 'ArrowLeft') show(current - 1)
})
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close()
})
let startX
large.addEventListener('touchstart', event => { startX = event.touches[0].clientX })
large.addEventListener('touchend', event => {
  const dx = event.changedTouches[0].clientX - startX
  if (Math.abs(dx) > 50) show(current - Math.sign(dx))
})
