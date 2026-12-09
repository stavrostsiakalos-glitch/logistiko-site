const toggle = document.querySelector('.itoggle');
const menu = document.getElementById('inner-menu');
function setMenu(open) { toggle.setAttribute('aria-expanded',String(open)); menu.classList.toggle('open',open); }
toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){setMenu(false);toggle.focus()}});
window.matchMedia('(min-width:851px)').addEventListener('change',()=>setMenu(false));
