// Shared core: storage, auth, UI chrome, helpers.
const DB = {
  get(k, fb){ try{ const v = localStorage.getItem('if_'+k); return v ? JSON.parse(v) : fb; }catch(e){ return fb; } },
  set(k, v){ try{ localStorage.setItem('if_'+k, JSON.stringify(v)); }catch(e){ toast('Storage error','error'); } },
  seed(){
    if(!DB.get('seeded')){
      Object.keys(SEED).forEach(k => DB.set(k, SEED[k]));
      DB.set('seeded', true);
    }
  },
  col(k){ return DB.get(k, []); }
};
const uid = p => p + Math.random().toString(36).slice(2,8) + Date.now().toString(36).slice(-4);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate = d => new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const money = n => '$' + Number(n).toFixed(2);
const stars = n => '★'.repeat(n) + '☆'.repeat(5-n);

async function hashPw(pw){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('if::'+pw));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
function notify(userId, type, msg){
  const list = DB.col('notifications');
  list.unshift({id:uid('n'),userId,type,msg,date:new Date().toISOString(),read:false});
  DB.set('notifications', list);
}
const Auth = {
  user(){ return DB.get('session', null); },
  async register({name,email,password,goal}){
    email = email.trim().toLowerCase();
    if(!name.trim() || name.trim().length < 2) return {error:'Please enter your full name.'};
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return {error:'Please enter a valid email address.'};
    if(password.length < 8) return {error:'Password must be at least 8 characters.'};
    const users = DB.col('users');
    if(users.some(u=>u.email===email)) return {error:'An account with this email already exists.'};
    const user = {id:uid('u'),name:name.trim(),email,pw:await hashPw(password),role:'member',goal:goal||'',joined:new Date().toISOString(),membership:null,goals:[],phone:''};
    users.push(user); DB.set('users',users);
    DB.set('session',{id:user.id,role:user.role});
    notify(user.id,'system','Welcome to IRONFORGE, '+user.name+'! Your first session is free.');
    return {user};
  },
  async login(email,password){
    email = email.trim().toLowerCase();
    const u = DB.col('users').find(u=>u.email===email);
    if(!u || u.pw !== await hashPw(password)) return {error:'Invalid email or password.'};
    DB.set('session',{id:u.id,role:u.role});
    return {user:u};
  },
  logout(){ localStorage.removeItem('if_session'); location.href = 'index.html'; },
  async reset(email,newpw){
    const users = DB.col('users'); const u = users.find(u=>u.email===email.trim().toLowerCase());
    if(!u) return {error:'No account found with that email.'};
    if(newpw.length < 8) return {error:'Password must be at least 8 characters.'};
    u.pw = await hashPw(newpw); DB.set('users',users);
    notify(u.id,'system','Your password was reset.');
    return {ok:true};
  },
  requireMember(){ const s = Auth.user(); if(!s){ location.href='login.html'; return null; } return DB.col('users').find(u=>u.id===s.id); },
  requireAdmin(){ const s = Auth.user(); if(!s || s.role!=='admin'){ toast('Admin access required','error'); location.href='login.html'; return null; } return DB.col('users').find(u=>u.id===s.id); }
};
function toast(msg, type='info'){
  const t = document.createElement('div');
  t.className = 'toast ' + type; t.textContent = msg;
  document.getElementById('toasts').appendChild(t);
  setTimeout(()=>t.remove(), 4200);
}
const NAV = [
  ['index.html','Home'],['about.html','About'],['programs.html','Programs'],['trainers.html','Trainers'],
  ['classes.html','Classes'],['membership.html','Membership'],['exercises.html','Exercises'],
  ['nutrition.html','Nutrition'],['calculators.html','Calculators'],['blog.html','Blog'],
  ['contact.html','Contact'],['faq.html','FAQ']
];
function renderChrome(){
  const page = document.body.dataset.page;
  const s = Auth.user();
  const me = s ? DB.col('users').find(u=>u.id===s.id) : null;
  const unread = me ? DB.col('notifications').filter(n=>n.userId===me.id && !n.read).length : 0;
  const link = (href,label) => `<li><a href="${href}" ${page===href.replace('.html','')?'aria-current="page"':''}>${label}</a></li>`;
  document.getElementById('header').innerHTML = `
  <header class="site-header"><nav class="nav" aria-label="Main">
    <a class="logo" href="index.html"><span class="mark">▮</span>IRONFORGE</a>
    <button class="nav-burger" id="burger" aria-label="Toggle menu" aria-expanded="false">☰</button>
    <ul class="nav-links" id="nav-links">${NAV.map(l=>link(l[0],l[1])).join('')}</ul>
    <div class="nav-actions">
      ${me ? `<a class="btn btn-ghost btn-sm" href="notifications.html" aria-label="Notifications (${unread} unread)">🔔${unread?`<span class="badge badge-red">${unread}</span>`:''}</a>
              <a class="btn btn-primary btn-sm" href="${me.role==='admin'?'admin.html':'dashboard.html'}">${me.role==='admin'?'Admin':'Dashboard'}</a>
              <button class="btn btn-ghost btn-sm" id="logout-btn">Logout</button>`
           : `<a class="btn btn-ghost btn-sm" href="login.html">Login</a><a class="btn btn-primary btn-sm" href="register.html">Join Now</a>`}
    </div>
  </nav></header>`;
  document.getElementById('footer').innerHTML = `
  <footer class="site-footer"><div class="container">
    <div class="footer-grid">
      <div><a class="logo" href="index.html"><span class="mark">▮</span>IRONFORGE</a>
        <p class="lead" style="margin-top:.7rem;font-size:.88rem">A premium strength & bodybuilding club. Real iron, real coaching, real results since 2012.</p>
        <p style="font-size:.85rem;color:var(--muted);margin-top:.6rem">44 Steel Avenue, Ironville · +1 555 0144 · train@ironforge.fit</p></div>
      <div><h3>Train</h3><ul><li><a href="programs.html">Programs</a></li><li><a href="classes.html">Classes</a></li><li><a href="trainers.html">Trainers</a></li><li><a href="exercises.html">Exercise Library</a></li></ul></div>
      <div><h3>Club</h3><ul><li><a href="membership.html">Membership</a></li><li><a href="about.html">About</a></li><li><a href="blog.html">Blog</a></li><li><a href="reviews.html">Reviews</a></li></ul></div>
      <div><h3>Support</h3><ul><li><a href="faq.html">FAQ</a></li><li><a href="contact.html">Contact</a></li><li><a href="calculators.html">Calculators</a></li><li><a href="login.html">Member Login</a></li></ul></div>
    </div>
    <div class="footer-bottom"><span>© 2025 IRONFORGE Gym. Demo build — data is stored in your browser.</span><span>Mon–Sun 05:00–23:00</span></div>
  </div></footer>`;
  const burger = document.getElementById('burger');
  if(burger) burger.addEventListener('click',()=>{
    const l = document.getElementById('nav-links');
    const open = l.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  const lb = document.getElementById('logout-btn');
  if(lb) lb.addEventListener('click', Auth.logout);
  // scroll reveal
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}
function modal(id, title, bodyHTML, onOpen){
  let m = document.getElementById(id);
  if(!m){
    m = document.createElement('div'); m.className='modal'; m.id=id;
    m.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <h3>${esc(title)}</h3><button class="btn btn-ghost btn-sm" data-close aria-label="Close">✕</button></div>
      <div class="modal-body"></div></div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e=>{ if(e.target===m || e.target.hasAttribute('data-close')) m.classList.remove('open'); });
    document.addEventListener('keydown', e=>{ if(e.key==='Escape') m.classList.remove('open'); });
  }
  m.querySelector('.modal-body').innerHTML = bodyHTML;
  m.classList.add('open');
  if(onOpen) onOpen(m);
  return m;
}
function phCard(label, cls=''){ return `<div class="ph ${cls}" data-label><span class="ph-label">${esc(label)}</span></div>`; }
DB.seed();
document.addEventListener('DOMContentLoaded', renderChrome);