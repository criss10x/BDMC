import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const domain = 'https://balideliverymoneychanger.com'
const aud = 'aud-to-idr-bali'
const places = [
  ['Seminyak', 'Villa delivery in Seminyak',
   'Staying in a private villa off a lane? Ayu can bring Indonesian rupiah to your villa entrance or reception.',
   'Which gate should I pin?',
   'Ask your host for the guest entrance. A booking address can point to the middle of a villa complex. Send the gate pin and the name on the sign, especially if you’re staying near a similarly named villa.',
   'Can I meet Ayu before dinner?',
   'Send the time you plan to leave your villa. Agree on a meeting time before heading out, so Ayu knows when someone will be there.',
   'I’m staying in a Seminyak villa and can meet at the entrance.'],
  ['Kuta', 'Your first day in Kuta',
   'Landing in Bali with Australian dollars? Arrange to exchange cash at your Kuta hotel after you arrive.',
   'Can I plan a delivery before my flight?',
   'Message Ayu with your hotel and arrival day. Once you’ve collected your bags and reached Kuta, confirm you’re at reception before agreeing on a handover time.',
   'What if I arrive late?',
   'Delivery ends at 8 pm Bali time. If you expect to reach your hotel after that, ask Ayu to arrange a morning visit instead.',
   'I’d like to meet at my Kuta hotel after check-in.'],
  ['Canggu', 'A meeting point in Canggu',
   'At a guesthouse, a villa or a surf stay? Arrange a rupiah delivery around the time you’ll be back at your accommodation.',
   'Should I send the beach name?',
   'A beach name such as Batu Bolong is a useful starting point. A pin for your accommodation entrance is more precise, especially if you’re staying down a side lane.',
   'Can I arrange it around a surf session?',
   'Tell Ayu when you expect to be back and able to check WhatsApp. If plans change, agree on a new time before leaving for the beach.',
   'I’ll be back at my accommodation in Canggu and can share the entrance pin.'],
  ['Ubud', 'Rupiah delivered in Ubud',
   'Exchange cash at your Ubud stay without a separate trip into the centre. Send Ayu your accommodation name and the nearest entrance.',
   'My stay is down a walking path. Where can we meet?',
   'Ask your host where scooter deliveries usually stop. Share that pin with Ayu and confirm whether you’ll meet at the path entrance or at reception.',
   'Can I arrange delivery after a day tour?',
   'If your return time is uncertain, message Ayu once your driver confirms the drop-off. Include the village name if your booking lists only Ubud.',
   'I’m staying in Ubud. Can we agree on a meeting point near my accommodation?'],
  ['Nusa Dua', 'Resort delivery in Nusa Dua',
   'Staying at a resort in Nusa Dua? Ask reception where outside deliveries are accepted, then arrange your currency exchange with Ayu.',
   'Which lobby should I use?',
   'If the resort has several wings, use the full resort name and the lobby sign. Check whether the meeting point is inside the grounds or at the main gate.',
   'Can I meet Ayu between activities?',
   'Choose a time when you can leave the pool or conference area and meet in person. A room number isn’t needed to arrange a lobby handover.',
   'I’m staying at a Nusa Dua resort. I’ll confirm the approved meeting point with reception.'],
  ['Uluwatu', 'From the clifftop to your door',
   'Arrange a cash exchange at your Uluwatu villa or hotel. A road-level entrance makes it easier to find you near the cliffs.',
   'Is a beach pin enough?',
   'If the pin points to the sand or the bottom of a stairway, ask your host for a pin at the top of the access road instead. Confirm a spot where you can both meet.',
   'What if I’m away for sunset?',
   'Arrange a handover before you head out or check with Ayu when you return. If it’s past 8 pm, you can ask about the next morning.',
   'I can share a road-level meeting point near my Uluwatu stay.'],
  ['Jimbaran', 'Delivery around Jimbaran Bay',
   'Have rupiah brought to your Jimbaran accommodation before heading out for a seafood dinner or moving on to your next stay.',
   'My hotel has a beach entrance and a road entrance. Which one do I send?',
   'Check with reception which entrance accepts deliveries. Send the entrance name with your pin so you and Ayu don’t end up on opposite sides of the property.',
   'Can I change a small amount before dinner?',
   'Yes. There’s no minimum exchange amount. Tell Ayu how much cash you want to change and when you’ll be leaving for dinner.',
   'I’d like to meet at my Jimbaran accommodation before heading out.'],
  ['Denpasar', 'Cash delivery in Denpasar',
   'Staying with family or at a city hotel in Denpasar? Arrange an in-person currency exchange at an agreed address.',
   'What details help Ayu find a residential address?',
   'Send the street, house number, neighbourhood and a location pin. If the property shares an entrance, mention the gate or a nearby sign.',
   'Does a flight to Denpasar count as a city address?',
   'A flight destination alone doesn’t tell Ayu where you’re staying. Send the actual accommodation address. If you’re heading straight to another area, choose that destination below.',
   'I’d like to arrange a delivery in Denpasar and can send my street and location pin.']
]
const areas = places.map(([name,topic,intro,q1,a1,q2,a2,message]) => ({
  name,topic,intro,q1,a1,q2,a2,message,
  slug:'money-changer-'+name.toLowerCase().replaceAll(' ','-'),
  title:'Money Changer in '+name+' | Free Delivery by Ayu'
}))
const australia = {
  name:'Bali',slug:aud,title:'AUD to IDR in Bali | Ayu Delivery Money Changer',
  topic:'For Australian travellers',
  intro:'Bring Australian dollars in cash and exchange them for Indonesian rupiah at your hotel or villa. Ayu delivers free across Ubud, Canggu and South Bali, with no minimum amount.',
  q1:'Can I ask for a rate before leaving Australia?',
  a1:'Yes. Send the amount in AUD, the area where you’ll stay in Bali and your arrival date. Ask Ayu when to reconfirm the quote before you meet.',
  q2:'How do I check my rupiah total?',
  a2:'Ask for two figures in the same message: the rate for one Australian dollar and the total IDR you’ll receive for your cash. For example, if you’re exchanging A$200, ask for the total for all A$200. Confirm the amount together at handover.',
  message:'I’d like to exchange Australian dollars for rupiah in Bali.'
}
const pages=[australia,...areas]
const link = p => '<a href="/'+p.slug+'/">'+p.name+'</a>'
const header=readFileHeader()
function readFileHeader(){
  return readFileSync(resolve('index.html'),'utf8').match(/<header>[\s\S]*?<\/header>/)[0].replaceAll('href="#','href="/#')
}


// Use the journal's anonymised images, alt text and original dimensions.
const journal = readFileSync(resolve('photos/index.html'), 'utf8')
const photos = [...journal.matchAll(/<a href="\/deliveries\/delivery-\d+\.webp"[^>]*><img [^>]+><\/a>/g)]
const viewer = journal.match(/<dialog[\s\S]*?<\/dialog>/)[0]
if (photos.length < pages.length * 6) throw Error('Not enough journal photos for the guides')

function trust(pageIndex){
 const items = Array.from({length:6}, (_, i) => {
  const photo = photos[pageIndex + i * pages.length][0]
  return photo.replace(/Open photo \d+ of \d+/, 'Open photo '+(i+1)+' of 6')
    .replace(/ loading="lazy"/,'').replace('<img ', '<img loading="lazy" ')
 }).join('\n')
 return `<article class="guide-body trust" aria-labelledby="trust-title">
 <div><small>Our family in Bali</small>
 <h2 id="trust-title">Why travellers<br><em>trust Ayu.</em></h2>
 <p>When you arrange a delivery, you’ll meet Ayu, her son or her daughter. Here’s what to expect when you exchange cash with our family.</p></div>
 <ol class="promises">
 <li><h3>Years of experience</h3><p>Ayu has spent years helping visitors to Bali exchange their cash for rupiah.</p></li>
 <li><h3>No deposit</h3><p>You don’t need to send money in advance. You exchange cash in person.</p></li>
 <li><h3>Counted in front of you</h3><p>We count the notes as you watch so you can check the total against the amount you agreed on.</p></li>
 <li><h3>A family delivery</h3><p>You can ask Ayu on WhatsApp which family member you’ll meet at your hotel or villa.</p></li>
 <li><h3>Free delivery, no minimum</h3><p>Even if you only want to change a small amount, delivery is free.</p></li>
 </ol></article>
 <article class="proof" aria-labelledby="proof-title">
 <small>From our photo journal</small>
 <h2 id="proof-title">Real deliveries. <em>Real people.</em></h2>
 <p>These photos are from deliveries across Bali. We’ve blurred faces to protect everyone’s privacy.</p>
 <div class="album preview-grid">${items}</div>
 <a class="ask gallery-link" href="/photos/">See all ${photos.length} photos ↗</a>
 </article>`
}

function render(p){
 const isAUD=p.slug===aud
 const url=domain+'/'+p.slug+'/'
 const heading=isAUD?'AUD to IDR<br>in <em>Bali.</em>':'Money changer<br>in <em>'+p.name+'.</em>'
 const quote='Hi Ayu! '+p.message+' Could you confirm the rate, total in IDR and delivery time?'
 const wa='https://wa.me/62816579851?text='+encodeURIComponent(quote)
 const description=isAUD?'Exchange Australian dollars for rupiah at your Bali hotel or villa. Ask Ayu for the AUD to IDR rate on WhatsApp. Free delivery with no minimum.':p.intro
 const data={'@context':'https://schema.org','@type':'Service',url,name:p.title,areaServed:isAUD?areas.map(a=>a.name):p.name,provider:{'@type':'Organization',name:'Bali Delivery Money Changer',alternateName:'Ayu Delivery Money Changer',telephone:'+62816579851',url:domain+'/'}}
 return `<!doctype html>
<html lang="en-AU"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${domain}/ayu.png">
<link rel="icon" href="/logo.png"><link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/photos/photos.css">
<link rel="stylesheet" href="/guide.css">
<script type="application/ld+json">${JSON.stringify(data)}</script></head>
<body>${header.replace(/https:\/\/wa\.me\/[^"]+/,wa)}
<main class="guide">
<div class="guide-hero"><div>
<small><i></i> ${p.topic}</small>
<h1>${heading}</h1>
<p>${p.intro}</p>
<a class="ask primary" href="${wa}" target="_blank" rel="noopener noreferrer">Ask Ayu for a rate ↗</a>
</div><img src="/ayu-guide.webp" width="960" height="640" alt="Ayu on her delivery scooter"></div>
${trust(pages.indexOf(p))}
<div class="guide-body">
<div><small>Frequently asked questions</small><h2>Before you <em>meet.</em></h2>
<p>Free delivery · No minimum<br>Morning to 8 pm, Bali time (WITA)</p>
${isAUD?'':'<a class="aud-guide" href="/aud-to-idr-bali/">Exchanging Australian dollars? ↗</a>'}</div>
<div><h3>${p.q1}</h3><p>${p.a1}</p><h3>${p.q2}</h3><p>${p.a2}</p>
<h3>Do I need to transfer money to book?</h3>
<p>No. Confirm the rate, rupiah total and meeting time on WhatsApp. No deposit or advance transfer is needed.</p>
<h3>How do we check the cash at delivery?</h3>
<p>We count the rupiah in front of you. Keep your WhatsApp quote handy so you can compare it with the total.</p>
<h3>What should I send on WhatsApp?</h3>
<p>“Hi Ayu! ${p.message} I have A$200 in cash. What’s the rate and how many rupiah would I receive?”</p>
<p>Replace the example amount with your own and add your preferred time. Ayu also accepts other currencies.</p></div></div>
<div class="guide-areas"><small>Delivery guides</small><h2>Where are you <em>staying?</em></h2>
<div class="area-links">${areas.filter(a=>a!==p).map(link).join('')}</div>
<a href="/#delivery">Delivery &amp; FAQ ↗</a></div>
<div class="guide-contact"><a class="ask primary" href="${wa}" target="_blank" rel="noopener noreferrer">Chat with Ayu on WhatsApp ↗</a></div>
</main>
${viewer}
<script type="module" src="/guide.js"></script>
</body></html>`
}
export const guideInputs = {}
for(const p of pages){
 mkdirSync(p.slug,{recursive:true})
 const file=resolve(p.slug,'index.html')
 writeFileSync(file,render(p))
 guideInputs[p.slug]=file
}
const paths=['','photos/',...pages.map(p=>p.slug+'/')]
writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(path=>'  <url><loc>'+domain+'/'+path+'</loc></url>').join('\n')+'\n</urlset>\n')
