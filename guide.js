import './photos/viewer.js'

const contact = document.querySelector('.guide-contact')
const heroAction = document.querySelector('.guide-hero .ask')
const options = {rootMargin: '-65px 0px 0px 0px'}
new IntersectionObserver(([entry]) => {
  contact.classList.toggle('floating', entry.boundingClientRect.bottom <= 65)
}, options).observe(heroAction)

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.animate(
        [{opacity: 0, transform: 'translateY(14px)'}, {opacity: 1, transform: 'none'}],
        {duration: 450, easing: 'ease-out'}
      )
      reveal.unobserve(entry.target)
    }
  })
  document.querySelectorAll('.promises li, .preview-grid a').forEach(item => reveal.observe(item))
}
