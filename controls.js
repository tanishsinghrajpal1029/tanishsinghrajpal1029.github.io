(()=>{
const el=s=>document.querySelector(s),body=document.body
body.classList.add('page')
el('.ask').onclick=()=>el('.site-guide__launcher')?.click()
function loadActivity(view){
 const src={map:'atom.js?v=3',carton:'lesson.js'}[view.id]
 if(!src||view.dataset.activity)return
 view.dataset.activity='loading'
 const script=document.createElement('script')
 script.src='/'+src+(src.includes('?')?'&':'?')+'sections=1'
 script.onload=()=>{view.dataset.activity='ready'}
 script.onerror=()=>{
  delete view.dataset.activity
  script.remove()
  const retry=document.createElement('button')
  retry.dataset.retry=''
  retry.textContent='Retry loading activity'
  retry.onclick=()=>{retry.remove();loadActivity(view)}
  view.prepend(retry)
 }
 view.querySelector('[data-retry]')?.remove()
 document.head.append(script)
}
const paths = {
  "intro": "/",
  "about": "/about/",
  "research": "/research/",
  "chemistry-research": "/research/chemistry/",
  "security-research": "/research/security/",
  "publications": "/publications/",
  "projects": "/projects/",
  "experience": "/experience/",
  "recognition": "/recognition/",
  "posts": "/writing/",
  "recruiters": "/resume/",
  "contact": "/contact/",
  "reach": "/contact/message/",
  "map": "/interactive-atom/",
  "carton": "/carton-experiment/",
  "work": "/#work",
  "research-atom": "/interactive-atom/#research-atom",
  "entanglement-research": "/research/"
}
// Only this page's content is active in the static document. Reattach the
// inert sections for the existing shared controls, Ask and the photo gallery.
if(body.dataset.section && window.sectionSupport){
 const sections=window.sectionSupport
 document.querySelectorAll('template[data-support]').forEach(t=>{
   t.innerHTML=sections[t.dataset.support]
   t.replaceWith(t.content)
 })
 delete window.sectionSupport
}
function route(){
 const id=location.hash.slice(1)
 const page=body.dataset.section
 if(Object.hasOwn(paths,id) && paths[id].split('#')[0]!==paths[page]){
   const url=new URL(paths[id],location.origin)
   url.search=location.search
   location.replace(url)
   return
 }
 const current=page==='research'?'entanglement-research':page

 const target=document.getElementById(id)||document.getElementById(current)
 const view=target.closest('.view')||el('#intro')
 document.querySelectorAll('.view').forEach(v=>v.hidden=v!==view)
 document.querySelectorAll('.top nav a').forEach(a=>a.toggleAttribute('aria-current',a.dataset.route===view.id))
 const menuId=({map:'research-atom',carton:'research',reach:'contact'})[view.id]||view.id
 document.querySelectorAll('#contents a').forEach(a=>{
  if(a.dataset.route===menuId)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 })
 body.classList.toggle('landing',view.id==='intro')
 const topic=target.closest('.research-card')||el('#entanglement-research')
 document.querySelectorAll('.research-card').forEach(card=>card.hidden=card!==topic)
 document.querySelectorAll('.subjects a').forEach(a=>a.toggleAttribute('aria-current',a.dataset.route===topic.id))
 el('.top nav a[data-route="research"]').toggleAttribute('aria-current',view.id==='research'||view.id==='carton')

 if(target!==view&&view.contains(target)&&!target.matches('.research-card'))target.scrollIntoView({behavior:'instant'})
 else scrollTo({top:0,behavior:'instant'})
 loadActivity(view)
 dispatchEvent(new Event('viewchange'))
}
if(body.dataset.section){
 const nav=el('.top nav')
 const tabs=[nav.querySelector('[data-route="about"]'),nav.querySelector('[data-route="research"]')]
 const mobile=matchMedia('(max-width:720px)')
 function alignUnderline(){
  const current=mobile.matches && tabs.find(link=>link.hasAttribute('aria-current'))
  nav.toggleAttribute('data-underline',!!current)
  if(!current)return
  const rect=current.getBoundingClientRect()
  nav.style.setProperty('--tab-x',(rect.left-nav.getBoundingClientRect().left)+'px')
  nav.style.setProperty('--tab-width',rect.width+'px')
 }
 addEventListener('viewchange',alignUnderline)
 mobile.addEventListener('change',alignUnderline)
 const sizes=new ResizeObserver(alignUnderline)
 for(const item of [nav,...tabs])sizes.observe(item)
 addEventListener('hashchange',route)
 route()
}
const menu=el('#menu'),contents=el('#contents')
function show(open){contents.hidden=!open;menu.setAttribute('aria-expanded',open)}
menu.onclick=()=>show(contents.hidden)
document.addEventListener('click',e=>{if(!menu.contains(e.target))show(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!contents.hidden){show(false);menu.focus()}})
if(!el('#posts')||!el('#reach'))return
const posts=[...document.querySelectorAll('.post-card')],search=el('#post-search'),topic=el('#post-category'),place=el('#post-location')
for(const v of [...new Set(posts.map(p=>p.dataset.location))].sort())place.add(new Option(v,v))
function filter(){
 let n=0
 for(const p of posts){
 p.hidden=!!((topic.value&&topic.value!==p.dataset.category)||(place.value&&place.value!==p.dataset.location)||!p.textContent.toLowerCase().includes(search.value.toLowerCase().trim()))
 if(!p.hidden)n++
 }
 el('#post-count').textContent=n+(n===1?' post':' posts')
 el('#empty-results').hidden=n!==0
}
search.oninput=topic.onchange=place.onchange=filter
el('#clear-search').onclick=()=>{search.value=topic.value=place.value='';filter();search.focus()}
filter()
el('.copy-email').onclick=async e=>{
 const b=e.currentTarget,address=el('.contact-value')
 try{await navigator.clipboard.writeText(address.textContent);b.textContent='Copied'}catch{getSelection().selectAllChildren(address);b.textContent='Selected'}
 setTimeout(()=>b.textContent='Copy',1800)
}
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');
    const formSuccess = document.getElementById('form-success');

    const submitButton = contactForm.querySelector('.send-button');
    const sendLabel = contactForm.querySelector('.send-label');

    contactForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      submitButton.disabled = true;
      sendLabel.textContent = 'Sending…';
      formStatus.classList.remove('error');
      formStatus.textContent = '';
      formSuccess.hidden = true;

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { Accept: 'application/json' }
        });

        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          const message = result.errors?.map(error => error.message).join(' ') || 'The message could not be sent. Please try again.';
          throw new Error(message);
        }

        contactForm.reset();
        formSuccess.hidden = false;
        formSuccess.focus();
      } catch (error) {
        formStatus.classList.add('error');
        formStatus.textContent = error.message || 'The message could not be sent. Please email me directly instead.';
      } finally {
        submitButton.disabled = false;
        sendLabel.textContent = 'Send message';
      }
    });
})()
