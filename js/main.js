// Public pages logic. Dispatched by body[data-page].
(function(){
  const page = document.body.dataset.page;
  const $ = s => document.querySelector(s);
  const plans = () => DB.col('plans');
  const programCard = p => `<article class="card reveal"><a href="program.html?id=${p.id}">${phCard(p.name+' — training photo placeholder')}</a>
    <div class="card-body"><span class="badge badge-red">${esc(p.difficulty)}</span><h3>${esc(p.name)}</h3>
    <p>${esc(p.desc.slice(0,90))}…</p>
    <div class="card-row"><span class="badge">${esc(p.duration)}</span><a class="btn btn-ghost btn-sm" href="program.html?id=${p.id}">View</a></div></div></article>`;
  const trainerCard = t => `<article class="card reveal">${phCard(t.name+' — trainer portrait placeholder')}
    <div class="card-body"><h3>${esc(t.name)}</h3><span class="badge badge-red">${esc(t.spec)}</span>
    <p>${esc(t.bio)}</p><div class="card-row"><span class="badge">${t.exp} yrs</span><a class="btn btn-primary btn-sm" href="trainers.html#book-${t.id}">Book</a></div></div></article>`;
  const reviewCard = r => `<article class="panel reveal"><div class="stars" aria-label="${r.rating} of 5 stars">${stars(r.rating)}</div>
    <p style="margin:.5rem 0">"${esc(r.text)}"</p><footer style="color:var(--muted);font-size:.82rem">— ${esc(r.name)}, ${fmtDate(r.date)}</footer></article>`;
  const blogCard = b => `<article class="card reveal"><a href="article.html?id=${b.id}">${phCard(b.title+' — article image placeholder')}</a>
    <div class="card-body"><span class="badge">${esc(b.cat)}</span><h3>${esc(b.title)}</h3><p>${esc(b.excerpt)}</p>
    <div class="card-row"><time datetime="${b.date}" style="color:var(--muted);font-size:.8rem">${fmtDate(b.date)}</time><a class="btn btn-ghost btn-sm" href="article.html?id=${b.id}">Read</a></div></div></article>`;
  const planCard = p => `<article class="panel reveal" style="display:flex;flex-direction:column;gap:.5rem">
    <h3>${esc(p.name)}</h3><div class="price">${money(p.price)}<small> / ${esc(p.duration)}</small></div>
    <ul style="list-style:none;font-size:.85rem;display:grid;gap:.3rem;color:var(--muted)">
      <li>✓ ${p.facilities.map(esc).join(' · ')}</li><li>✓ ${p.benefits.map(esc).join(' · ')}</li><li>✗ ${p.limits.map(esc).join(' · ')}</li></ul>
    <a class="btn btn-primary" style="margin-top:auto" href="payments.html?plan=${p.id}">Subscribe Now</a></article>`;

  if(page==='home'){
    const stats = DB.col('stats');
    const heroStats = [['2,400+','Active members'],['18','Years open'],['32','Certified coaches'],['96%','Member retention']];
    $('#hero-stats').innerHTML = heroStats.map(s=>`<li><b data-count>${s[0]}</b><span>${s[1]}</span></li>`).join('');
    $('#home-programs').innerHTML = DB.col('programs').slice(0,4).map(programCard).join('');
    $('#home-facilities').innerHTML = DB.col('facilities').map(f=>`<article class="panel reveal"><h3>${esc(f.name)}</h3><p style="color:var(--muted);font-size:.9rem">${esc(f.desc)}</p></article>`).join('');
    $('#home-plans').innerHTML = plans().map(planCard).join('');
    $('#home-trainers').innerHTML = DB.col('trainers').slice(0,3).map(trainerCard).join('');
    $('#home-reviews').innerHTML = DB.col('reviews').filter(r=>r.status==='approved').slice(0,3).map(reviewCard).join('');
    $('#home-blog').innerHTML = DB.col('blog').slice(0,3).map(blogCard).join('');
  }

  if(page==='about'){
    const el = $('#about-values');
    if(el) el.innerHTML = [['Effort','We reward the work, not the talk.'],['Technique','Every rep has a standard, and coaches enforce it.'],['Community','The floor is friendly; the training is not.'],['Honesty','No miracle promises — just process and patience.']]
      .map(v=>`<article class="panel reveal"><h3>${v[0]}</h3><p style="color:var(--muted);font-size:.9rem">${v[1]}</p></article>`).join('');
  }

  if(page==='membership'){
    const wrap = $('#plans-grid');
    if(wrap) wrap.innerHTML = plans().map(planCard).join('');
  }

  if(page==='programs'){
    const grid = $('#programs-grid');
    if(grid){
      const render = (list) => grid.innerHTML = list.length ? list.map(programCard).join('') : `<div class="empty" style="grid-column:1/-1">No programs match that filter.</div>`;
      render(DB.col('programs'));
      document.querySelectorAll('.chip').forEach(ch=>ch.addEventListener('click',()=>{
        document.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed', c===ch));
        const v = ch.dataset.filter;
        render(v==='all' ? DB.col('programs') : DB.col('programs').filter(p=>p.difficulty===v));
      }));
    }
  }

  if(page==='program'){
    const p = DB.col('programs').find(x=>x.id===new URLSearchParams(location.search).get('id'));
    const wrap = $('#program-detail');
    if(!p){ wrap.innerHTML = '<div class="empty">Program not found. <a href="programs.html" style="color:var(--accent-2)">Back to programs</a></div>'; return; }
    document.title = p.name + ' — IRONFORGE Gym';
    wrap.innerHTML = `<div class="breadcrumb"><a href="programs.html">Programs</a> / ${esc(p.name)}</div>
      <h1>${esc(p.name)}</h1>
      <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:2rem;margin-top:1.5rem" class="split">
        <div>${phCard(p.name+' — program photo placeholder','')}
          <p style="margin-top:1rem;color:var(--muted)">${esc(p.desc)} Sessions are coach-led, scaled to your level, and tracked in your member scheduler.</p>
          <a class="btn btn-primary" style="margin-top:1rem" href="payments.html?plan=premium">Join on Premium</a></div>
        <div class="panel"><h3>Program facts</h3>
          <table><tbody>
            <tr><th>Difficulty</th><td>${esc(p.difficulty)}</td></tr>
            <tr><th>Duration</th><td>${esc(p.duration)}</td></tr>
            <tr><th>Focus</th><td>${esc(p.focus)}</td></tr>
            <tr><th>Schedule</th><td>${esc(p.days)}</td></tr>
          </tbody></table>
          <h3 style="margin-top:1rem">What a week looks like</h3>
          <ul style="color:var(--muted);font-size:.9rem;padding-left:1.1rem"><li>2–3 primary lift sessions</li><li>1–2 accessory/conditioning days</li><li>1 mobility + recovery day</li></ul>
        </div></div>`;
  }

  if(page==='trainers'){
    const grid = $('#trainers-grid');
    if(grid){
      grid.innerHTML = DB.col('trainers').map(t=>`
        <article class="card" id="book-${t.id}">${phCard(t.name+' — trainer portrait placeholder')}
        <div class="card-body"><h3>${esc(t.name)}</h3><span class="badge badge-red">${esc(t.spec)}</span>
        <p>${esc(t.bio)}</p>
        <dl style="font-size:.82rem;color:var(--muted);display:grid;gap:.2rem">
          <div><dt style="display:inline;font-weight:700">Experience:</dt> ${t.exp} years</div>
          <div><dt style="display:inline;font-weight:700">Qualifications:</dt> ${esc(t.quals)}</div>
          <div><dt style="display:inline;font-weight:700">Availability:</dt> ${esc(t.avail)}</div></dl>
        <button class="btn btn-primary book-btn" data-id="${t.id}" data-name="${esc(t.name)}" style="margin-top:auto">Book a Trainer</button></div></article>`).join('');
      grid.addEventListener('click', e=>{
        const b = e.target.closest('.book-btn'); if(!b) return;
        const me = Auth.user();
        if(!me){ toast('Please log in to book a trainer.','error'); location.href='login.html'; return; }
        modal('book-modal','Book '+b.dataset.name, `
          <form id="book-form"><div class="field"><label for="bk-date">Preferred date</label><input type="date" id="bk-date" required min="${new Date().toISOString().slice(0,10)}"></div>
          <div class="field"><label for="bk-time">Preferred time</label><input type="time" id="bk-time" required></div>
          <div class="field"><label for="bk-goal">Your goal</label><input id="bk-goal" placeholder="e.g. add 20kg to my squat"></div>
          <p class="form-msg" id="bk-msg" role="alert"></p>
          <button class="btn btn-primary" style="width:100%">Confirm booking request</button></form>`, m=>{
          m.querySelector('#book-form').addEventListener('submit', ev=>{
            ev.preventDefault();
            const list = DB.col('bookings');
            list.push({id:uid('bk'),userId:me.id,trainer:b.dataset.id,trainerName:b.dataset.name,date:m.querySelector('#bk-date').value,time:m.querySelector('#bk-time').value,goal:m.querySelector('#bk-goal').value,status:'pending'});
            DB.set('bookings',list);
            notify(me.id,'booking','Trainer booking request sent to '+b.dataset.name+'.');
            m.classList.remove('open'); toast('Booking request sent! Check notifications.','success');
          });
        });
      });
    }
  }

  if(page==='exercises'){
    const grid = $('#ex-grid'), search = $('#ex-search');
    if(!grid) return;
    const groups = ['all','chest','back','shoulders','biceps','triceps','legs','abs','cardio'];
    let state = {g:'all',q:''};
    const render = () => {
      const list = DB.col('exercises').filter(x=>(state.g==='all'||x.group===state.g) && (x.name+x.muscle).toLowerCase().includes(state.q));
      grid.innerHTML = list.length ? list.map(x=>`<article class="card"><div class="card-body">
        <div class="card-row" style="padding:0;margin:0"><h3>${esc(x.name)}</h3><span class="badge badge-red">${esc(x.group)}</span></div>
        <p><b>Target:</b> ${esc(x.muscle)} · <b>Sets:</b> ${esc(x.sets)} · <b>Level:</b> ${esc(x.diff)}</p>
        <p><b>Equipment:</b> ${esc(x.equip)}</p>
        <p style="margin-top:auto">${esc(x.steps)}</p></div></article>`).join('')
        : `<div class="empty" style="grid-column:1/-1">No exercises found. Try another muscle group or search term.</div>`;
    };
    document.querySelectorAll('.chip').forEach(ch=>ch.addEventListener('click',()=>{
      document.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed', c===ch));
      state.g = ch.dataset.filter; render();
    }));
    search.addEventListener('input', ()=>{ state.q = search.value.toLowerCase().trim(); render(); });
    render();
  }

  if(page==='nutrition'){
    const wrap = $('#nutrition-grid');
    if(wrap) wrap.innerHTML = DB.col('nutrition').map(n=>`<article class="panel reveal"><h3>${esc(n.name)}</h3>
      <div class="stat-grid" style="grid-template-columns:repeat(4,1fr);margin:.8rem 0">
        <div class="stat"><b>${n.kcal}</b><span>kcal</span></div><div class="stat"><b>${n.protein}g</b><span>protein</span></div>
        <div class="stat"><b>${n.carbs}g</b><span>carbs</span></div><div class="stat"><b>${n.fat}g</b><span>fat</span></div></div>
      <h3 style="font-size:.9rem;color:var(--muted)">Meal schedule</h3>
      <ul style="font-size:.88rem;color:var(--muted);padding-left:1.1rem;margin:.4rem 0">${n.meals.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>
      <h3 style="font-size:.9rem;color:var(--muted)">Tips</h3>
      <ul style="font-size:.88rem;color:var(--muted);padding-left:1.1rem">${n.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></article>`).join('');
  }

  if(page==='calculators'){
    const out = (id,html) => { const el = document.getElementById(id); el.innerHTML = html; el.classList.add('panel'); };
    const num = id => parseFloat(document.getElementById(id).value);
    const valid = (...vals) => vals.every(v=>!isNaN(v) && v>0);
    const fBmi = () => {
      const w=num('bmi-w'), h=num('bmi-h')/100;
      if(!valid(w,h)||h<0.5) return out('bmi-out','<p class="form-msg error">Enter a valid weight (kg) and height (cm).</p>');
      const bmi = w/(h*h); const cat = bmi<18.5?'Underweight':bmi<25?'Healthy':bmi<30?'Overweight':'Obese';
      out('bmi-out',`<h3>Your BMI: ${bmi.toFixed(1)}</h3><span class="badge ${bmi>=18.5&&bmi<25?'badge-green':'badge-amber'}">${cat}</span><p style="color:var(--muted);font-size:.88rem;margin-top:.5rem">Healthy range is 18.5–24.9. BMI ignores muscle mass — pair it with the body-fat estimate.</p>`);
    };
    const fBmr = () => {
      const w=num('bmr-w'), h=num('bmr-h'), a=num('bmr-a'), s=document.getElementById('bmr-s').value;
      if(!valid(w,h,a)) return out('bmr-out','<p class="form-msg error">Enter valid weight, height and age.</p>');
      const bmr = Math.round(10*w + 6.25*h - 5*a + (s==='m'?5:-161));
      out('bmr-out',`<h3>Your BMR: ${bmr.toLocaleString()} kcal/day</h3><p style="color:var(--muted);font-size:.88rem">Calories burned at complete rest (Mifflin-St Jeor).</p>`);
    };
    const fTdee = () => {
      const w=num('tdee-w'), h=num('tdee-h'), a=num('tdee-a'), s=document.getElementById('tdee-s').value, act=parseFloat(document.getElementById('tdee-act').value);
      if(!valid(w,h,a)) return out('tdee-out','<p class="form-msg error">Enter valid weight, height and age.</p>');
      const bmr = 10*w + 6.25*h - 5*a + (s==='m'?5:-161);
      const tdee = Math.round(bmr*act);
      out('tdee-out',`<h3>Daily calories: ${tdee.toLocaleString()} kcal</h3>
        <ul style="font-size:.88rem;color:var(--muted);padding-left:1.1rem"><li>Cut (−20%): <b>${Math.round(tdee*0.8).toLocaleString()}</b> kcal</li>
        <li>Maintain: <b>${tdee.toLocaleString()}</b> kcal</li><li>Gain (+15%): <b>${Math.round(tdee*1.15).toLocaleString()}</b> kcal</li></ul>`);
    };
    const fBf = () => {
      const w=num('bf-w'), h=num('bf-h'), neck=num('bf-neck'), waist=num('bf-waist'), hipS=document.getElementById('bf-hip');
      const hip = hipS ? num('bf-hip') : 0; const female = !!hipS;
      const need = valid(w,h,neck,waist) && (!female || valid(hip));
      if(!need) return out('bf-out','<p class="form-msg error">Fill in all measurements in cm (weight in kg).</p>');
      const bf = female ? 495/(1.29579-0.35004*Math.log10(waist+hip-neck)+0.22100*Math.log10(h))-450
                        : 495/(1.0324-0.19077*Math.log10(waist-neck)+0.15456*Math.log10(h))-450;
      out('bf-out',`<h3>Estimated body fat: ${bf.toFixed(1)}%</h3><span class="badge ${bf<25?'badge-green':'badge-amber'}">${bf<6?'Essential':bf<14?'Athletic':bf<18?'Fitness':bf<25?'Average':'Above average'}</span><p style="color:var(--muted);font-size:.85rem;margin-top:.5rem">US Navy tape method, ±3% accuracy.</p>`);
    };
    const fPro = () => {
      const w=num('pro-w'), act=document.getElementById('pro-act').value;
      if(!valid(w)) return out('pro-out','<p class="form-msg error">Enter a valid weight in kg.</p>');
      const mult = {light:1.4,moderate:1.8,hard:2.2}[act];
      out('pro-out',`<h3>Daily protein: ${Math.round(w*mult)}g</h3><p style="color:var(--muted);font-size:.88rem">≈ ${Math.round(w*mult/4)}g per meal across 4 meals. Spread it out — total daily intake matters most.</p>`);
    };
    [['bmi-form',fBmi],['bmr-form',fBmr],['tdee-form',fTdee],['bf-form',fBf],['pro-form',fPro]].forEach(([id,fn])=>{
      const f = document.getElementById(id); if(f) f.addEventListener('submit', e=>{ e.preventDefault(); fn(); });
    });
  }

  if(page==='faq'){
    const wrap = $('#faq-list');
    if(wrap){
      wrap.innerHTML = DB.col('faqs').map((f,i)=>`<div class="acc-item"><button aria-expanded="false" aria-controls="faq-${i}"><span>${esc(f.q)}</span><span aria-hidden="true">+</span></button><div class="acc-body" id="faq-${i}">${esc(f.a)}</div></div>`).join('');
      wrap.addEventListener('click', e=>{
        const b = e.target.closest('button'); if(!b) return;
        const item = b.parentElement; const open = item.classList.toggle('open');
        b.setAttribute('aria-expanded', open);
        b.querySelector('span:last-child').textContent = open ? '−' : '+';
      });
    }
  }

  if(page==='blog'){
    const grid = $('#blog-grid');
    if(grid){
      const render = list => grid.innerHTML = list.length ? list.map(blogCard).join('') : '<div class="empty" style="grid-column:1/-1">No articles found.</div>';
      render(DB.col('blog'));
      const s = document.getElementById('blog-search');
      s.addEventListener('input', ()=>{ const q=s.value.toLowerCase(); render(DB.col('blog').filter(b=>(b.title+b.excerpt+b.cat).toLowerCase().includes(q))); });
      document.querySelectorAll('.chip').forEach(ch=>ch.addEventListener('click',()=>{
        document.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed', c===ch));
        const v = ch.dataset.cat; render(v==='all'?DB.col('blog'):DB.col('blog').filter(b=>b.cat===v));
      }));
    }
  }

  if(page==='article'){
    const b = DB.col('blog').find(x=>x.id===new URLSearchParams(location.search).get('id'));
    const wrap = $('#article-body');
    if(!b){ wrap.innerHTML = '<div class="empty">Article not found.</div>'; return; }
    document.title = b.title + ' — IRONFORGE Blog';
    wrap.innerHTML = `<div class="breadcrumb"><a href="blog.html">Blog</a> / ${esc(b.cat)}</div>
      <h1>${esc(b.title)}</h1>
      <p style="color:var(--muted);margin:.6rem 0 1.4rem"><time datetime="${b.date}">${fmtDate(b.date)}</time> · ${esc(b.cat)}</p>
      ${phCard(b.title+' — article image placeholder')}
      <p style="font-size:1.05rem;margin-top:1.4rem;max-width:70ch">${esc(b.body)}</p>
      <h2 style="margin-top:2rem">Related articles</h2>
      <div class="grid grid-3" style="margin-top:1rem">${DB.col('blog').filter(x=>x.id!==b.id && x.cat===b.cat).concat(DB.col('blog').filter(x=>x.id!==b.id && x.cat!==b.cat)).slice(0,3).map(blogCard).join('')}</div>`;
  }

  if(page==='contact'){
    const f = document.getElementById('contact-form');
    if(f) f.addEventListener('submit', e=>{
      e.preventDefault();
      const name=f.name.value.trim(), email=f.email.value.trim(), msg=f.message.value.trim();
      const mEl = document.getElementById('ct-msg');
      if(name.length<2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || msg.length<10){
        mEl.className='form-msg error'; mEl.textContent='Please enter your name, a valid email, and a message of at least 10 characters.'; return;
      }
      const list = DB.col('messages');
      list.push({id:uid('m'),name,email,msg,date:new Date().toISOString(),status:'new'});
      DB.set('messages',list);
      f.reset(); mEl.className='form-msg success'; mEl.textContent='Message sent! Our team replies within one business day.';
      toast('Message sent successfully','success');
    });
  }

  if(page==='reviews'){
    const grid = $('#reviews-grid'), form = document.getElementById('review-form');
    const render = () => {
      const list = DB.col('reviews').filter(r=>r.status==='approved');
      grid.innerHTML = list.length ? list.map(reviewCard).join('') : '<div class="empty" style="grid-column:1/-1">No approved reviews yet — be the first!</div>';
    };
    render();
    if(form) form.addEventListener('submit', e=>{
      e.preventDefault();
      const name = form.rname.value.trim(), text = form.rtext.value.trim(), rating = parseInt(form.rrating.value);
      const mEl = document.getElementById('rv-msg');
      if(name.length<2 || text.length<15){ mEl.className='form-msg error'; mEl.textContent='Please add your name and a review of at least 15 characters.'; return; }
      const list = DB.col('reviews');
      list.push({id:uid('r'),name,text,rating,status:'pending',date:new Date().toISOString()});
      DB.set('reviews',list);
      form.reset(); mEl.className='form-msg success'; mEl.textContent='Thank you! Your review is pending admin approval and will appear once approved.';
      toast('Review submitted for moderation','success');
    });
  }
})();