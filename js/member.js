// Member-area pages: auth, dashboard, scheduler, attendance, payments, classes, notifications.
(function(){
  const page = document.body.dataset.page;
  const $ = s => document.querySelector(s);
  const me = () => { const s = Auth.user(); return s ? DB.col('users').find(u=>u.id===s.id) : null; };
  const saveMe = u => { const users = DB.col('users'); const i = users.findIndex(x=>x.id===u.id); if(i>-1){ users[i]=u; DB.set('users',users); } };

  if(page==='login'){
    const f = document.getElementById('login-form');
    f.addEventListener('submit', async e=>{
      e.preventDefault();
      const mEl = document.getElementById('lg-msg'); mEl.className='form-msg'; mEl.textContent='Checking…';
      const r = await Auth.login(f.email.value, f.password.value);
      if(r.error){ mEl.className='form-msg error'; mEl.textContent=r.error; return; }
      location.href = r.user.role==='admin' ? 'admin.html' : 'dashboard.html';
    });
    const rp = document.getElementById('reset-toggle');
    if(rp) rp.addEventListener('click', ()=>{
      modal('reset-modal','Reset password', `<form id="reset-form">
        <div class="field"><label for="rs-email">Account email</label><input type="email" id="rs-email" required></div>
        <div class="field"><label for="rs-pw">New password (min 8 chars)</label><input type="password" id="rs-pw" required minlength="8"></div>
        <p class="form-msg" id="rs-msg" role="alert"></p>
        <button class="btn btn-primary" style="width:100%">Reset password</button></form>`, m=>{
        m.querySelector('#reset-form').addEventListener('submit', async ev=>{
          ev.preventDefault();
          const r = await Auth.reset(m.querySelector('#rs-email').value, m.querySelector('#rs-pw').value);
          const msg = m.querySelector('#rs-msg');
          if(r.error){ msg.className='form-msg error'; msg.textContent=r.error; return; }
          msg.className='form-msg success'; msg.textContent='Password updated. You can log in now.';
        });
      });
    });
  }

  if(page==='register'){
    const f = document.getElementById('reg-form');
    f.addEventListener('submit', async e=>{
      e.preventDefault();
      const mEl = document.getElementById('rg-msg'); mEl.className='form-msg'; mEl.textContent='Creating account…';
      if(f.password.value !== f.confirm.value){ mEl.className='form-msg error'; mEl.textContent='Passwords do not match.'; return; }
      const r = await Auth.register({name:f.name.value,email:f.email.value,password:f.password.value,goal:f.goal.value});
      if(r.error){ mEl.className='form-msg error'; mEl.textContent=r.error; return; }
      toast('Account created — welcome!','success');
      const plan = new URLSearchParams(location.search).get('plan');
      location.href = plan ? 'payments.html?plan='+plan : 'dashboard.html';
    });
  }

  if(page==='dashboard'){
    const u = Auth.requireMember(); if(!u) return;
    const all = DB.col('users'); const fresh = all.find(x=>x.id===u.id) || u;
    document.getElementById('welcome').textContent = 'Welcome back, ' + fresh.name.split(' ')[0];
    const mem = fresh.membership;
    document.getElementById('mem-info').innerHTML = mem
      ? `<span class="badge badge-green">Active</span> <b>${esc(mem.planName)}</b> plan · expires ${fmtDate(mem.expires)}${mem.demo?' · <span class="badge badge-amber">demo payment</span>':''}`
      : `<span class="badge badge-amber">No active membership</span> <a class="btn btn-primary btn-sm" href="membership.html" style="margin-left:.5rem">Choose a plan</a>`;
    const mySessions = DB.col('schedule').filter(s=>s.userId===fresh.id);
    document.getElementById('wk-progress').innerHTML = mySessions.length
      ? `${mySessions.length} planned sessions this week · ${mySessions.filter(s=>s.done).length} completed`
      : '<span style="color:var(--muted)">No sessions planned yet.</span> <a href="scheduler.html" style="color:var(--accent-2)">Plan your week →</a>';
    const upcoming = DB.col('bookings').filter(b=>b.userId===fresh.id).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4);
    document.getElementById('upcoming').innerHTML = upcoming.length
      ? upcoming.map(b=>`<div class="sess"><div class="row"><span>${esc(b.trainerName)}</span><span class="badge ${b.status==='confirmed'?'badge-green':'badge-amber'}">${esc(b.status)}</span></div><span style="color:var(--muted)">${fmtDate(b.date)} ${esc(b.time)}</span></div>`).join('')
      : '<p style="color:var(--muted);font-size:.88rem">No upcoming trainer or class bookings.</p>';
    const att = DB.col('attendance').filter(a=>a.userId===fresh.id).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);
    document.getElementById('att-history').innerHTML = att.length
      ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>In</th><th>Out</th></tr></thead><tbody>${att.map(a=>`<tr><td>${fmtDate(a.date)}</td><td>${esc(a.in||'—')}</td><td>${esc(a.out||'—')}</td></tr>`).join('')}</tbody></table></div>`
      : '<p style="color:var(--muted);font-size:.88rem">No check-ins yet. <a href="attendance.html" style="color:var(--accent-2)">Check in now →</a></p>';
    const myNotifs = DB.col('notifications').filter(n=>n.userId===fresh.id).slice(0,4);
    document.getElementById('dash-notifs').innerHTML = myNotifs.length
      ? myNotifs.map(n=>`<div class="sess"><div class="row"><span>${esc(n.msg)}</span></div><span style="color:var(--muted);font-size:.75rem">${fmtDate(n.date)}</span></div>`).join('')
      : '<p style="color:var(--muted);font-size:.88rem">No notifications yet.</p>';
    // goals
    const renderGoals = () => {
      document.getElementById('goals-list').innerHTML = fresh.goals.length
        ? fresh.goals.map((g,i)=>`<div class="sess"><div class="row"><span>${esc(g.text)}</span><button class="btn btn-ghost btn-sm" data-del-goal="${i}" aria-label="Delete goal">✕</button></div></div>`).join('')
        : '<p style="color:var(--muted);font-size:.88rem">No goals yet — add one below.</p>';
    };
    renderGoals();
    document.getElementById('goals-list').addEventListener('click', e=>{
      const b = e.target.closest('[data-del-goal]'); if(!b) return;
      fresh.goals.splice(parseInt(b.dataset.delGoal),1); saveMe(fresh); renderGoals();
    });
    document.getElementById('goal-form').addEventListener('submit', e=>{
      e.preventDefault();
      const t = document.getElementById('goal-input').value.trim();
      if(t.length<3){ toast('Goal must be at least 3 characters.','error'); return; }
      fresh.goals.push({text:t}); saveMe(fresh); document.getElementById('goal-input').value=''; renderGoals();
    });
    // profile
    const pf = document.getElementById('profile-form');
    pf.name.value = fresh.name; pf.phone.value = fresh.phone||''; pf.goal.value = fresh.goal||'';
    pf.addEventListener('submit', e=>{
      e.preventDefault();
      if(pf.name.value.trim().length<2){ toast('Name too short','error'); return; }
      fresh.name = pf.name.value.trim(); fresh.phone = pf.phone.value.trim(); fresh.goal = pf.goal.value.trim();
      saveMe(fresh); toast('Profile saved','success');
    });
  }

  if(page==='scheduler'){
    const u = Auth.requireMember(); if(!u) return;
    const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const cats = ['Strength','Cardio','Mobility','Class'];
    const render = () => {
      const list = DB.col('schedule').filter(s=>s.userId===u.id);
      document.getElementById('week-grid').innerHTML = days.map(d=>{
        const items = list.filter(s=>s.day===d).sort((a,b)=>a.time.localeCompare(b.time));
        return `<div class="week-col"><h4>${d}</h4>${items.length ? items.map(s=>`
          <div class="sess"><div class="row"><b>${esc(s.name)}</b><span class="badge">${esc(s.cat)}</span></div>
          <div class="row"><span style="color:var(--muted)">${esc(s.time)} · ${s.dur}min ${s.done?'· ✅':''}</span>
          <span><button class="btn btn-ghost btn-sm" data-edit="${s.id}" aria-label="Edit session">✎</button>
          <button class="btn btn-ghost btn-sm" data-del="${s.id}" aria-label="Delete session">🗑</button></span></div></div>`).join('')
          : '<p style="color:var(--muted);font-size:.78rem">Rest day</p>'}</div>`;
      }).join('');
    };
    render();
    const openForm = (sess) => modal('sess-modal', sess?'Edit session':'Add session', `
      <form id="sess-form">
        <div class="field"><label for="ss-name">Session name</label><input id="ss-name" required value="${sess?esc(sess.name):''}" placeholder="e.g. Push day"></div>
        <div class="field"><label for="ss-day">Day</label><select id="ss-day">${days.map(d=>`<option ${sess&&sess.day===d?'selected':''}>${d}</option>`).join('')}</select></div>
        <div class="field"><label for="ss-time">Start time</label><input type="time" id="ss-time" required value="${sess?esc(sess.time):''}"></div>
        <div class="field"><label for="ss-dur">Duration (minutes)</label><input type="number" id="ss-dur" min="10" max="240" required value="${sess?sess.dur:60}"></div>
        <div class="field"><label for="ss-cat">Category</label><select id="ss-cat">${cats.map(c=>`<option ${sess&&sess.cat===c?'selected':''}>${c}</option>`).join('')}</select></div>
        <p class="form-msg" id="ss-msg" role="alert"></p>
        <button class="btn btn-primary" style="width:100%">${sess?'Save changes':'Add session'}</button></form>`, m=>{
        m.querySelector('#sess-form').addEventListener('submit', ev=>{
          ev.preventDefault();
          const list = DB.col('schedule');
          const data = {name:m.querySelector('#ss-name').value.trim(),day:m.querySelector('#ss-day').value,time:m.querySelector('#ss-time').value,dur:parseInt(m.querySelector('#ss-dur').value),cat:m.querySelector('#ss-cat').value};
          if(!data.name){ m.querySelector('#ss-msg').className='form-msg error'; m.querySelector('#ss-msg').textContent='Please name the session.'; return; }
          if(sess){ Object.assign(list.find(x=>x.id===sess.id), data); }
          else list.push({id:uid('s'),userId:u.id,done:false,...data});
          DB.set('schedule',list); m.classList.remove('open'); render(); toast('Schedule updated','success');
        });
      });
    document.getElementById('add-sess').addEventListener('click', ()=>openForm(null));
    document.getElementById('week-grid').addEventListener('click', e=>{
      const list = DB.col('schedule');
      const del = e.target.closest('[data-del]');
      if(del){ if(confirm('Delete this session?')){ DB.set('schedule', list.filter(s=>s.id!==del.dataset.del)); render(); toast('Session deleted'); } return; }
      const ed = e.target.closest('[data-edit]');
      if(ed) openForm(list.find(s=>s.id===ed.dataset.edit));
    });
  }

  if(page==='attendance'){
    const u = Auth.requireMember(); if(!u) return;
    const today = new Date().toISOString().slice(0,10);
    const render = () => {
      const list = DB.col('attendance').filter(a=>a.userId===u.id).sort((a,b)=>b.date.localeCompare(a.date));
      const t = list.find(a=>a.date===today);
      const btn = document.getElementById('check-btn');
      btn.textContent = t && !t.out ? 'Check Out' : (t ? 'Checked out — see you tomorrow' : 'Check In');
      btn.disabled = !!(t && t.out);
      document.getElementById('att-status').innerHTML = t
        ? `Today: in at <b>${esc(t.in)}</b>${t.out?' · out at <b>'+esc(t.out)+'</b>':' · still training 💪'}`
        : 'You have not checked in today.';
      const month = today.slice(0,7);
      const mCount = list.filter(a=>a.date.startsWith(month)).length;
      document.getElementById('att-stats').innerHTML = `<div class="stat-grid" style="grid-template-columns:repeat(3,1fr)">
        <div class="stat kpi"><b>${list.length}</b><span>Total visits</span></div>
        <div class="stat kpi"><b>${mCount}</b><span>This month</span></div>
        <div class="stat kpi"><b>${mCount ? Math.round(mCount/new Date().getDate()*100) : 0}%</b><span>Month consistency</span></div></div>`;
      document.getElementById('att-table').innerHTML = list.length
        ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Check-in</th><th>Check-out</th></tr></thead><tbody>${list.map(a=>`<tr><td>${fmtDate(a.date)}</td><td>${esc(a.in||'—')}</td><td>${esc(a.out||'—')}</td></tr>`).join('')}</tbody></table></div>`
        : '<div class="empty">No attendance records yet.</div>';
    };
    render();
    document.getElementById('check-btn').addEventListener('click', ()=>{
      const list = DB.col('attendance');
      const t = list.find(a=>a.userId===u.id && a.date===today);
      const now = new Date().toTimeString().slice(0,5);
      if(t && !t.out){ t.out = now; notify(u.id,'attendance','Checked out at '+now+'. Nice work!'); }
      else { list.push({id:uid('a'),userId:u.id,date:today,in:now,out:null}); notify(u.id,'attendance','Checked in at '+now+'.'); }
      DB.set('attendance',list); render(); toast('Attendance recorded','success');
    });
  }

  if(page==='payments'){
    const u = Auth.requireMember(); if(!u) return;
    const planId = new URLSearchParams(location.search).get('plan');
    const plans = DB.col('plans');
    const sel = document.getElementById('plan-select');
    sel.innerHTML = plans.map(p=>`<option value="${p.id}" ${p.id===planId?'selected':''}>${p.name} — ${money(p.price)} / ${p.duration}</option>`).join('');
    const updatePrice = () => {
      const p = plans.find(x=>x.id===sel.value);
      document.getElementById('checkout-price').textContent = money(p.price);
      document.getElementById('checkout-summary').textContent = `${p.name} plan · ${p.duration} · ${p.facilities.join(', ')}`;
    };
    sel.addEventListener('change', updatePrice); updatePrice();
    document.getElementById('pay-form').addEventListener('submit', e=>{
      e.preventDefault();
      const f = e.target;
      if(!/^\d{16}$/.test(f.card.value.replace(/\s/g,''))){ document.getElementById('pay-msg').className='form-msg error'; document.getElementById('pay-msg').textContent='Card number must be 16 digits (demo mode accepts any 16 digits).'; return; }
      if(!/^\d{3}$/.test(f.cvc.value)){ document.getElementById('pay-msg').className='form-msg error'; document.getElementById('pay-msg').textContent='CVC must be 3 digits.'; return; }
      const btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Processing…';
      setTimeout(()=>{
        const p = plans.find(x=>x.id===sel.value);
        const tx = {id:uid('tx'),userId:u.id,planId:p.id,planName:p.name,amount:p.price,date:new Date().toISOString(),status:'paid',mode:'demo',last4:f.card.value.replace(/\s/g,'').slice(-4)};
        const txs = DB.col('payments'); txs.push(tx); DB.set('payments',txs);
        const users = DB.col('users'); const me = users.find(x=>x.id===u.id);
        const days = p.duration.includes('6')?180:p.duration.includes('3')?90:30;
        me.membership = {planId:p.id,planName:p.name,expires:new Date(Date.now()+days*864e5).toISOString().slice(0,10),demo:true};
        DB.set('users',users);
        notify(u.id,'payment',`Payment received: ${p.name} plan (${money(p.price)}, demo mode). Membership active until ${me.membership.expires}.`);
        document.getElementById('pay-result').innerHTML = `<div class="panel" style="border-color:var(--success)"><h3 style="color:var(--success)">✓ Payment successful (demo mode)</h3>
          <p style="color:var(--muted);font-size:.9rem">Transaction ${tx.id} · ${money(tx.amount)} · card ••••${tx.last4}. Your <b>${p.name}</b> membership is active until ${fmtDate(me.membership.expires)}. A receipt is in your payment history.</p>
          <a class="btn btn-primary btn-sm" href="dashboard.html" style="margin-top:.6rem">Go to dashboard</a></div>`;
        btn.disabled = false; btn.textContent = 'Pay ' + money(p.price);
        renderHistory(); toast('Payment recorded (demo)','success');
      }, 900);
    });
    const renderHistory = () => {
      const txs = DB.col('payments').filter(t=>t.userId===u.id).sort((a,b)=>b.date.localeCompare(a.date));
      document.getElementById('pay-history').innerHTML = txs.length
        ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Plan</th><th>Amount</th><th>Status</th><th>Receipt</th></tr></thead><tbody>${txs.map(t=>`<tr><td>${fmtDate(t.date)}</td><td>${esc(t.planName)}</td><td>${money(t.amount)}</td><td><span class="badge badge-green">${t.status} (demo)</span></td><td><a class="btn btn-ghost btn-sm" download="receipt-${t.id}.txt" href="data:text/plain,IRONFORGE%20Receipt%0A${encodeURIComponent('Txn '+t.id+' | '+t.planName+' | '+money(t.amount)+' | '+t.date+' | demo payment | card ****'+t.last4)}">Download</a></td></tr>`).join('')}</tbody></table></div>`
        : '<div class="empty">No transactions yet.</div>';
    };
    renderHistory();
  }

  if(page==='classes'){
    const u = Auth.requireMember(); if(!u) return;
    const render = () => {
      const classes = DB.col('classes'), bookings = DB.col('bookings');
      document.getElementById('classes-grid').innerHTML = classes.map(c=>{
        const taken = bookings.filter(b=>b.classId===c.id && b.status==='confirmed').length;
        const mine = bookings.find(b=>b.classId===c.id && b.userId===u.id && b.status==='confirmed');
        const full = taken >= c.cap;
        return `<article class="card"><div class="card-body"><div class="card-row" style="padding:0;margin:0">
          <h3>${esc(c.name)}</h3><span class="badge badge-red">${esc(c.cat)}</span></div>
          <p><b>Coach:</b> ${esc(c.trainer)} · <b>${esc(c.when)}</b> · ${c.dur} min</p>
          <p style="color:var(--muted)">Capacity: <b>${taken}/${c.cap}</b> booked ${full?'· <span class="badge badge-amber">Full</span>':''}</p>
          <div class="card-row">${mine
            ? `<span class="badge badge-green">You're booked</span><button class="btn btn-danger btn-sm" data-cancel="${c.id}">Cancel</button>`
            : `<button class="btn btn-primary" data-book="${c.id}" ${full?'disabled':''}>${full?'Class full':'Book class'}</button>`}</div>
        </div></article>`;
      }).join('');
    };
    render();
    document.getElementById('classes-grid').addEventListener('click', e=>{
      const bookings = DB.col('bookings');
      const bk = e.target.closest('[data-book]');
      if(bk){
        const c = DB.col('classes').find(x=>x.id===bk.dataset.book);
        const taken = bookings.filter(b=>b.classId===c.id && b.status==='confirmed').length;
        if(taken >= c.cap){ toast('Sorry, that class is full.','error'); render(); return; }
        bookings.push({id:uid('bk'),userId:u.id,classId:c.id,trainerName:c.trainer,name:c.name,when:c.when,date:new Date().toISOString().slice(0,10),time:c.when,status:'confirmed'});
        DB.set('bookings',bookings);
        notify(u.id,'booking','Booked: '+c.name+' ('+c.when+'). Confirmation sent.');
        render(); toast('Booked! See you there.','success'); return;
      }
      const cx = e.target.closest('[data-cancel]');
      if(cx){
        if(!confirm('Cancel this booking?')) return;
        DB.set('bookings', bookings.filter(b=>!(b.classId===cx.dataset.cancel && b.userId===u.id && b.status==='confirmed')));
        const c = DB.col('classes').find(x=>x.id===cx.dataset.cancel);
        notify(u.id,'booking','Booking cancelled: '+c.name+'.');
        render(); toast('Booking cancelled');
      }
    });
  }

  if(page==='notifications'){
    const u = Auth.requireMember(); if(!u) return;
    const render = () => {
      const list = DB.col('notifications').filter(n=>n.userId===u.id);
      document.getElementById('notif-list').innerHTML = list.length
        ? list.map(n=>`<div class="sess" style="opacity:${n.read?'.6':'1'}"><div class="row"><span>${esc(n.msg)}</span><span class="badge ${n.type==='payment'?'badge-green':n.type==='booking'?'badge-red':''}">${esc(n.type)}</span></div><span style="color:var(--muted);font-size:.75rem">${fmtDate(n.date)}</span></div>`).join('')
        : '<div class="empty">No notifications yet.</div>';
      list.forEach(n=>n.read=true); DB.set('notifications', DB.col('notifications').map(n=>list.find(x=>x.id===n.id)||n));
    };
    render();
  }
})();