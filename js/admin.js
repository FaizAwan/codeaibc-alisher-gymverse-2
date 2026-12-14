// Admin dashboard: stats, charts, CRUD over all collections. Role-protected.
(function(){
  if(document.body.dataset.page !== 'admin') return;
  const admin = Auth.requireAdmin(); if(!admin) return;
  const $ = s => document.querySelector(s);
  const TABS = ['overview','members','trainers','plans','programs','classes','bookings','attendance','blog','reviews','messages','notifications'];
  let tab = 'overview';

  const table = (cols, rows, actions) => `<div class="table-wrap"><table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}<th>Actions</th></tr></thead>
    <tbody>${rows.length?rows.map(r=>`<tr>${r.cells.map(c=>`<td>${c}</td>`).join('')}<td>${actions(r)}</td></tr>`).join(''):`<tr><td colspan="${cols.length+1}"><div class="empty">Nothing here yet.</div></td></tr>`}</tbody></table></div>`;
  const editBtn = (col,id) => `<button class="btn btn-ghost btn-sm" data-edit="${col}:${id}">Edit</button> <button class="btn btn-danger btn-sm" data-del="${col}:${id}">Delete</button>`;

  const views = {
    overview(){
      const users = DB.col('users').filter(u=>u.role!=='admin');
      const active = users.filter(u=>u.membership && new Date(u.membership.expires) > new Date());
      const revenue = DB.col('payments').reduce((s,t)=>s+t.amount,0);
      const byMonth = {};
      DB.col('payments').forEach(t=>{ const m=t.date.slice(0,7); byMonth[m]=(byMonth[m]||0)+t.amount; });
      const months = Object.keys(byMonth).sort().slice(-6);
      const max = Math.max(...months.map(m=>byMonth[m]),1);
      return `<div class="stat-grid">
        <div class="stat kpi"><b>${users.length}</b><span>Total members</span></div>
        <div class="stat kpi"><b>${active.length}</b><span>Active</span></div>
        <div class="stat kpi"><b>${users.length-active.length}</b><span>Expired / none</span></div>
        <div class="stat kpi"><b>${money(revenue)}</b><span>Total revenue (demo)</span></div></div>
        <div class="panel" style="margin-top:1.2rem"><h3>Revenue by month</h3>
        <div class="bar-chart">${months.length?months.map(m=>`<div style="height:${Math.round(byMonth[m]/max*100)}%"><span>${m.slice(5)} · $${Math.round(byMonth[m])}</span></div>`).join(''):'<p style="color:var(--muted)">No payments recorded yet.</p>'}</div></div>
        <div class="panel" style="margin-top:1.2rem"><h3>Quick counts</h3><p style="color:var(--muted);font-size:.9rem">Classes: ${DB.col('classes').length} · Bookings: ${DB.col('bookings').length} · Pending reviews: ${DB.col('reviews').filter(r=>r.status==='pending').length} · New messages: ${DB.col('messages').filter(m=>m.status==='new').length} · Visits logged: ${DB.col('attendance').length}</p></div>`;
    },
    members(){
      const users = DB.col('users').filter(u=>u.role!=='admin');
      return table(['Name','Email','Membership','Expires'], users.map(u=>({id:u.id,cells:[esc(u.name),esc(u.email),u.membership?`<span class="badge badge-green">${esc(u.membership.planName)}</span>`:'<span class="badge">None</span>',u.membership?fmtDate(u.membership.expires):'—']})), r=>editBtn('users',r.id));
    },
    trainers(){
      return table(['Name','Specialty','Exp','Availability'], DB.col('trainers').map(t=>({id:t.id,cells:[esc(t.name),esc(t.spec),t.exp+'y',esc(t.avail)]})), r=>editBtn('trainers',r.id));
    },
    plans(){
      return table(['Plan','Price','Duration'], DB.col('plans').map(p=>({id:p.id,cells:[esc(p.name),money(p.price),esc(p.duration)]})), r=>editBtn('plans',r.id));
    },
    programs(){
      return table(['Program','Level','Duration'], DB.col('programs').map(p=>({id:p.id,cells:[esc(p.name),esc(p.difficulty),esc(p.duration)]})), r=>editBtn('programs',r.id));
    },
    classes(){
      return table(['Class','Coach','When','Capacity'], DB.col('classes').map(c=>({id:c.id,cells:[esc(c.name),esc(c.trainer),esc(c.when),c.cap]})), r=>editBtn('classes',r.id));
    },
    bookings(){
      return table(['Member','Item','Date','Status'], DB.col('bookings').map(b=>({id:b.id,cells:[esc(b.trainerName||b.name||''),esc(b.when||b.time||''),fmtDate(b.date),`<span class="badge ${b.status==='confirmed'?'badge-green':'badge-amber'}">${esc(b.status)}</span>`]})), r=>editBtn('bookings',r.id));
    },
    attendance(){
      const users = DB.col('users');
      return table(['Member','Date','In','Out'], DB.col('attendance').slice().sort((a,b)=>b.date.localeCompare(a.date)).map(a=>{
        const u = users.find(x=>x.id===a.userId);
        return {id:a.id,cells:[u?esc(u.name):'Unknown',fmtDate(a.date),esc(a.in||'—'),esc(a.out||'—')]};
      }), ()=>'<span style="color:var(--muted);font-size:.8rem">read-only</span>');
    },
    blog(){
      return table(['Title','Category','Date'], DB.col('blog').map(b=>({id:b.id,cells:[esc(b.title),esc(b.cat),fmtDate(b.date)]})), r=>editBtn('blog',r.id));
    },
    reviews(){
      return table(['Name','Rating','Review','Status'], DB.col('reviews').map(r=>({id:r.id,cells:[esc(r.name),stars(r.rating),esc(r.text.slice(0,60))+'…',`<span class="badge ${r.status==='approved'?'badge-green':'badge-amber'}">${r.status}</span>`]})),
        r=>`${r.cells[3].includes('approved')?`<button class="btn btn-ghost btn-sm" data-mod="reviews:${r.id}:pending">Unpublish</button>`:`<button class="btn btn-primary btn-sm" data-mod="reviews:${r.id}:approved">Approve</button>`} <button class="btn btn-danger btn-sm" data-del="reviews:${r.id}">Delete</button>`);
    },
    messages(){
      return table(['From','Email','Message','Status'], DB.col('messages').map(m=>({id:m.id,cells:[esc(m.name),esc(m.email),esc(m.msg.slice(0,70)),`<span class="badge ${m.status==='new'?'badge-amber':'badge-green'}">${m.status}</span>`]})),
        r=>`${r.cells[3].includes('new')?`<button class="btn btn-primary btn-sm" data-mod="messages:${r.id}:read">Mark read</button>`:''} <button class="btn btn-danger btn-sm" data-del="messages:${r.id}">Delete</button>`);
    },
    notifications(){
      const users = DB.col('users');
      return `<div class="panel" style="margin-bottom:1rem"><h3>Broadcast announcement</h3>
        <form id="broadcast-form"><div class="field"><label for="bc-msg">Message to all members</label><input id="bc-msg" required placeholder="e.g. Gym closes early Friday 8PM for maintenance"></div>
        <button class="btn btn-primary">Send announcement</button></form></div>` +
        table(['Member','Type','Message','Date'], DB.col('notifications').map(n=>{const u=users.find(x=>x.id===n.userId);return {id:n.id,cells:[u?esc(u.name):'—',esc(n.type),esc(n.msg),fmtDate(n.date)]};}),
        r=>`<button class="btn btn-danger btn-sm" data-del="notifications:${r.id}">Delete</button>`);
    }
  };

  // generic add/edit form for simple collections
  const FIELDS = {
    trainers:[['name','Name'],['spec','Specialty'],['exp','Years experience (number)'],['quals','Qualifications'],['bio','Bio'],['avail','Availability']],
    plans:[['name','Plan name'],['price','Price (USD, number)'],['duration','Duration']],
    programs:[['name','Program name'],['difficulty','Difficulty'],['duration','Duration'],['desc','Description'],['focus','Focus'],['days','Days / week']],
    classes:[['name','Class name'],['cat','Category (strength/yoga/cardio)'],['trainer','Trainer'],['when','Schedule (e.g. Mon/Wed 07:00)'],['dur','Duration min (number)'],['cap','Capacity (number)']],
    blog:[['title','Title'],['cat','Category'],['excerpt','Excerpt'],['body','Body text']],
    users:[['name','Name'],['email','Email'],['phone','Phone']]
  };
  function openEditor(col, item){
    const fields = FIELDS[col]; if(!fields) return;
    modal('edit-modal',(item?'Edit ':'Add ')+col.slice(0,-1), `<form id="edit-form">${fields.map(f=>{
      const v = item ? (f[0]==='exp'||f[0]==='price'||f[0]==='dur'||f[0]==='cap' ? item[f[0]] : item[f[0]]||'') : '';
      const type = ['exp','price','dur','cap'].includes(f[0]) ? 'number' : 'text';
      return `<div class="field"><label for="ed-${f[0]}">${f[1]}</label><input id="ed-${f[0]}" type="${type}" value="${esc(v)}" ${f[0]==='name'||f[0]==='title'?'required':''}></div>`;
    }).join('')}<p class="form-msg" id="ed-msg" role="alert"></p><button class="btn btn-primary" style="width:100%">Save</button></form>`, m=>{
      m.querySelector('#edit-form').addEventListener('submit', ev=>{
        ev.preventDefault();
        const list = DB.col(col);
        const obj = item || {id:uid(col.slice(0,1))};
        fields.forEach(f=>{
          let v = m.querySelector('#ed-'+f[0]).value;
          if(['exp','price','dur','cap'].includes(f[0])) v = parseFloat(v)||0;
          obj[f[0]] = v;
        });
        if(!item){ if(col==='blog'){ obj.date = new Date().toISOString().slice(0,10); } list.push(obj); }
        else { const i = list.findIndex(x=>x.id===item.id); list[i] = obj; }
        DB.set(col,list); m.classList.remove('open'); render(); toast('Saved','success');
      });
    });
  }

  function render(){
    document.querySelectorAll('.admin-nav button').forEach(b=>b.setAttribute('aria-current', b.dataset.tab===tab));
    $('#admin-view').innerHTML = '<h2 style="margin-bottom:1rem">'+tab[0].toUpperCase()+tab.slice(1)+'</h2>' + views[tab]();
  }

  document.querySelector('.admin-nav').addEventListener('click', e=>{
    const b = e.target.closest('button[data-tab]'); if(b){ tab = b.dataset.tab; render(); }
  });
  document.getElementById('admin-view').addEventListener('click', e=>{
    const ed = e.target.closest('[data-edit]');
    if(ed){ const [col,id] = ed.dataset.edit.split(':'); openEditor(col, DB.col(col).find(x=>x.id===id)); return; }
    const del = e.target.closest('[data-del]');
    if(del){
      const [col,id] = del.dataset.del.split(':');
      if(confirm('Delete this '+col.slice(0,-1)+'? This cannot be undone.')){
        DB.set(col, DB.col(col).filter(x=>x.id!==id)); render(); toast('Deleted');
      } return;
    }
    const mod = e.target.closest('[data-mod]');
    if(mod){ const [col,id,status] = mod.dataset.mod.split(':');
      const list = DB.col(col); const item = list.find(x=>x.id===id); if(item){ item.status = status; DB.set(col,list); render(); toast('Updated','success'); } return; }
    const add = e.target.closest('#add-btn');
    if(add) openEditor(tab, null);
  });
  document.getElementById('admin-view').addEventListener('submit', e=>{
    if(e.target.id==='broadcast-form'){
      e.preventDefault();
      const msg = document.getElementById('bc-msg').value.trim();
      DB.col('users').filter(u=>u.role!=='admin').forEach(u=>notify(u.id,'announcement',msg));
      document.getElementById('bc-msg').value=''; render(); toast('Announcement sent to all members','success');
    }
  });
  const showAdd = () => { const btn = document.getElementById('add-btn'); const editable = FIELDS[tab]; btn.style.display = editable?'inline-flex':'none'; };
  const origRender = render;
  render = function(){ origRender(); showAdd(); };
  document.getElementById('add-btn').addEventListener('click', ()=>openEditor(tab, null));
  render();
})();