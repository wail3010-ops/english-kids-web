'use strict';
const $=s=>document.querySelector(s);
const app=$('#app'),backBtn=$('#back'),titleEl=$('#title');
let DATA=null,lessons=[],stories=[];
let prog=JSON.parse(localStorage.getItem('ek_progress')||'{"passed":[],"best":{},"gameStars":0,"stories":[],"exams":{}}');
function saveProg(){localStorage.setItem('ek_progress',JSON.stringify(prog));renderStars();pushSoon();}
function totalStars(){let s=prog.gameStars||0;for(const k in prog.best)s+=prog.best[k][0];for(const k in prog.exams)s+=examStars(prog.exams[k][0],prog.exams[k][1]);return s;}
function examStars(score,total){if(score===total)return 3;if(score>=total*0.6)return 2;if(score>0)return 1;return 0;}
function renderStars(){$('#stars').textContent='⭐ '+totalStars();}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function pick(a,n){return shuffle(a).slice(0,n);}
function speak(text,rate=0.85){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=rate;const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('en'));if(v)u.voice=v;speechSynthesis.speak(u);}catch(e){}}
let stack=[];
function go(fn,title){stack.push({fn,title});render(fn,title);}
function render(fn,title){titleEl.textContent=title;backBtn.hidden=stack.length<=1;window.scrollTo(0,0);fn();}
backBtn.onclick=()=>{stack.pop();const t=stack[stack.length-1];if(t)render(t.fn,t.title);};
function home(){stack=[{fn:homeView,title:'🔤 معلّم الإنجليزية'}];render(homeView,'🔤 معلّم الإنجليزية');}
function homeView(){
  app.innerHTML=`<div class="hero"><div class="big">🔤</div><h1>معلّم الإنجليزية للأطفال</h1>
  <p>${lessons.length} درسًا • ألعاب • قصص • اختبارات الصفوف</p></div>
  <div class="grid">
   <div class="card" id="c-lessons"><div class="ic">📚</div><h2>الدروس</h2><p>بالصور والصوت</p></div>
   <div class="card" id="c-games"><div class="ic">🎮</div><h2>الألعاب</h2><p>العب وتعلّم</p></div>
   <div class="card" id="c-exams"><div class="ic">📝</div><h2>اختبارات الصفوف</h2><p>الرابع والخامس والسادس</p></div>
   <div class="card" id="c-stories"><div class="ic">📖</div><h2>القصص</h2><p>اقرأ واستمع</p></div>
  </div>
  <button class="btn ghost" id="c-parents">👨‍👩‍👧 للأهل: حفظ التقدم برمز عائلي</button>
  <div class="install">📱 <b>للتثبيت على آيفون:</b> افتح الصفحة في سفاري، اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية».</div>`;
  $('#c-lessons').onclick=()=>go(stagesView,'📚 الدروس');
  $('#c-games').onclick=()=>go(gamesView,'🎮 الألعاب');
  $('#c-exams').onclick=()=>go(examsView,'📝 اختبارات الصفوف');
  $('#c-stories').onclick=()=>go(storiesView,'📖 القصص');
  $('#c-parents').onclick=()=>go(parentsView,'👨‍👩‍👧 للأهل');
}
// ---------- الدروس ----------
function stagesView(){
  app.innerHTML='<div class="list">'+DATA.stages.map(s=>{
    const ls=lessons.filter(l=>l.stage===s.number);
    const done=ls.filter(l=>prog.passed.includes(l.id)).length;
    return `<div class="row" data-stage="${s.number}"><div class="ic">${s.emoji}</div>
    <div class="grow"><h3>${esc(s.titleAr)}</h3><p>${esc(s.levelAr)} • ${ls.length} درسًا</p></div>
    <span class="badge">${done}/${ls.length} ✅</span></div>`;}).join('')+'</div>';
  app.querySelectorAll('[data-stage]').forEach(el=>el.onclick=()=>{
    const s=DATA.stages.find(x=>x.number==el.dataset.stage);
    go(()=>lessonsView(s),s.emoji+' '+s.titleAr);});
}
function lessonsView(stage){
  const ls=lessons.filter(l=>l.stage===stage.number);
  app.innerHTML='<div class="list">'+ls.map(l=>`<div class="row" data-id="${esc(l.id)}">
    <div class="ic">${l.examples[0]?.emoji||'⭐'}</div>
    <div class="grow"><h3>${esc(l.titleAr)}</h3><p class="en">${esc(l.titleEn)}</p></div>
    ${prog.passed.includes(l.id)?'<span class="badge">✅ أنجزته</span>':''}</div>`).join('')+'</div>';
  app.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>{
    const l=lessons.find(x=>x.id===el.dataset.id);go(()=>lessonView(l),'📚 '+l.titleAr);});
}
function lessonView(l){
  app.innerHTML=`<div class="teacher">${esc(l.teacherAr)}
   <button class="btn ghost" id="hear-teacher">🔊 اسمع الشرح بالإنجليزية</button></div>
   <div class="words">${l.examples.map((e,i)=>`<div class="word" data-i="${i}">
     <div class="e">${e.emoji}</div><div class="w">${esc(e.word)}</div><div class="a">${esc(e.ar)}</div></div>`).join('')}</div>
   <p class="center">اضغط أي كلمة لسماع نطقها 🔊</p>
   <button class="btn" id="quiz">✏️ ابدأ التمرين</button>`;
  $('#hear-teacher').onclick=()=>speak(l.teacherEn,0.9);
  app.querySelectorAll('.word').forEach(el=>el.onclick=()=>speak(l.examples[el.dataset.i].word));
  $('#quiz').onclick=()=>go(()=>quizView(l.quiz,score=>{
    const old=prog.best[l.id];
    if(!old||score>old[0])prog.best[l.id]=[score,l.quiz.length];
    if(score>0&&!prog.passed.includes(l.id))prog.passed.push(l.id);
    saveProg();
  },'أحسنت يا بطل! 🎉'),'✏️ تمرين: '+l.titleAr);
}
// محرك أسئلة اختيار من متعدد
function quizView(questions,onDone,doneMsg){
  let i=0,score=0;const mistakes=[];
  function step(){
    if(i>=questions.length){
      app.innerHTML=`<div class="q center"><div class="big-emoji">🎉</div>
       <h2>${doneMsg}</h2><p style="font-size:22px">نتيجتك: <b>${score} من ${questions.length}</b> ⭐</p>
       ${mistakes.length?'<h3>مراجعة الأخطاء</h3>'+mistakes.map(m=>`<div class="mistake">${esc(m.q)}<br>الإجابة الصحيحة: <b>${esc(m.a)}</b></div>`).join(''):''}
       <button class="btn" id="done">تم ✅</button></div>`;
      onDone(score,mistakes);
      $('#done').onclick=()=>backBtn.onclick();
      return;
    }
    const q=questions[i];
    const opts=q.options.map((o,idx)=>({o,ok:idx===q.answer}));
    const shown=shuffle(opts);
    app.innerHTML=`<div class="meta"><span>السؤال ${i+1} من ${questions.length}</span><span>⭐ ${score}</span></div>
     <div class="progress"><div style="width:${i/questions.length*100}%"></div></div>
     <div class="q"><div class="qt">${q.ar?esc(q.ar)+'<br>':''}<span class="en" style="display:block">${esc(q.en)}</span></div>
     ${q.listen?`<button class="btn ghost" id="listen">🔊 اسمع الكلمة</button>`:''}
     ${q.emoji?`<div class="big-emoji">${q.emoji}</div>`:''}
     <div id="opts">${shown.map((s,idx)=>`<button class="opt" data-i="${idx}">${esc(s.o)}</button>`).join('')}</div>
     <div class="feedback" id="fb"></div></div>`;
    if(q.listen){$('#listen').onclick=()=>speak(q.listen);speak(q.listen);}
    app.querySelectorAll('.opt').forEach(btn=>btn.onclick=()=>{
      const s=shown[btn.dataset.i];
      app.querySelectorAll('.opt').forEach(b=>b.disabled=true);
      if(s.ok){btn.classList.add('good');score++;$('#fb').textContent='صحيح! 🎉';}
      else{btn.classList.add('bad');$('#fb').textContent='الإجابة الصحيحة: '+q.options[q.answer];
        mistakes.push({q:q.ar||q.en,a:q.options[q.answer]});
        app.querySelectorAll('.opt').forEach((b,idx)=>{if(shown[idx].ok)b.classList.add('good');});}
      setTimeout(()=>{i++;step();},1300);
    });
  }
  step();
}
// ---------- الألعاب ----------
function allWords(){
  const seen=new Map();
  lessons.forEach(l=>l.examples.forEach(e=>{if(/^[A-Za-z ]+$/.test(e.word)&&e.ar)seen.set(e.word.toLowerCase(),e);}));
  return [...seen.values()];
}
function gamesView(){
  const games=[
    ['🔡','رتّب الحروف','كوّن الكلمة من الحروف',orderGame],
    ['❓','الحرف الناقص','ما الحرف المفقود؟',missingGame],
    ['🔊','اسمع واختر','اسمع الكلمة واختر صورتها',listenGame],
    ['💡','ما معنى الكلمة؟','اختر المعنى الصحيح',meaningGame]];
  app.innerHTML='<div class="grid">'+games.map((g,i)=>`<div class="card" data-g="${i}">
    <div class="ic">${g[0]}</div><h2>${g[1]}</h2><p>${g[2]}</p></div>`).join('')+'</div>';
  app.querySelectorAll('[data-g]').forEach(el=>el.onclick=()=>{
    const g=games[el.dataset.g];go(g[3],g[0]+' '+g[1]);});
}
function gameDone(score,total){
  prog.gameStars=(prog.gameStars||0)+score;saveProg();
  app.innerHTML=`<div class="q center"><div class="big-emoji">🏆</div><h2>أحسنت يا بطل!</h2>
   <p style="font-size:22px">نتيجتك: <b>${score} من ${total}</b> ⭐</p>
   <button class="btn" id="done">تم ✅</button></div>`;
  $('#done').onclick=()=>backBtn.onclick();
}
function meaningGame(){
  const words=allWords();
  const qs=pick(words,5).map(w=>({en:w.word,ar:'ما معنى هذه الكلمة؟',emoji:w.emoji,listen:w.word,
    options:shuffle([w.ar,...pick(words.filter(x=>x.ar!==w.ar),2).map(x=>x.ar)]),answer:0}));
  qs.forEach((q,i)=>{const w=words.find(x=>x.word===q.en);q.answer=q.options.indexOf(w.ar);});
  quizView(qs,s=>{prog.gameStars=(prog.gameStars||0)+s;saveProg();},'أحسنت يا بطل! 🎉');
}
function listenGame(){
  const words=allWords();
  const qs=pick(words,5).map(w=>{
    const opts=shuffle([w,...pick(words.filter(x=>x.word!==w.word),2)]);
    return {en:'',ar:'اسمع الكلمة واختر الصورة الصحيحة',listen:w.word,
      options:opts.map(o=>o.emoji+' '+o.ar),answer:opts.indexOf(w)};});
  quizView(qs,s=>{prog.gameStars=(prog.gameStars||0)+s;saveProg();},'أحسنت يا بطل! 🎉');
}
function orderGame(){letterGame(false);}
function missingGame(){letterGame(true);}
function letterGame(missing){
  const words=allWords().filter(w=>/^[A-Za-z]{3,7}$/.test(w.word));
  const rounds=pick(words,5);let r=0,score=0;
  function step(){
    if(r>=rounds.length)return gameDone(score,rounds.length);
    const w=rounds[r],word=w.word.toUpperCase();
    let built=[],pool,missingIdx=-1;
    if(missing){
      missingIdx=1+Math.floor(Math.random()*(word.length-2));
      pool=shuffle([word[missingIdx],...pick('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c=>c!==word[missingIdx]),3)]);
    }else{
      do{pool=shuffle(word.split(''));}while(pool.join('')===word&&word.length>2);
    }
    function draw(msg=''){
      const slots=missing?word.split('').map((c,i)=>i===missingIdx?(built[0]||'_'):c):word.split('').map((c,i)=>built[i]||'_');
      app.innerHTML=`<div class="meta"><span>الجولة ${r+1} من ${rounds.length}</span><span>⭐ ${score}</span></div>
       <div class="q center"><div class="big-emoji">${w.emoji}</div>
       <p style="font-size:20px"><b>${esc(w.ar)}</b> — ${missing?'ما الحرف الناقص؟':'رتّب الحروف لتكوين الكلمة'}</p>
       <button class="btn ghost" id="hear">🔊 اسمع الكلمة</button>
       <div class="tiles">${slots.map(c=>`<button class="tile slot ${c==='_'?'empty':''}">${c}</button>`).join('')}</div>
       <div class="tiles">${pool.map((c,i)=>`<button class="tile" data-i="${i}" ${c===null?'disabled':''}>${c||''}</button>`).join('')}</div>
       <div class="feedback">${msg}</div>
       ${!missing?'<button class="btn ghost" id="clear">🧹 مسح</button>':''}</div>`;
      $('#hear').onclick=()=>speak(w.word);
      const cl=$('#clear');if(cl)cl.onclick=()=>{built=[];pool=shuffle(word.split(''));draw();};
      app.querySelectorAll('[data-i]').forEach(btn=>btn.onclick=()=>{
        const c=pool[btn.dataset.i];if(!c)return;
        if(missing){
          if(c===word[missingIdx]){score++;built=[c];draw('صحيح! 🎉 '+word);speak(w.word);setTimeout(()=>{r++;step();},1200);}
          else draw('حاول مرة أخرى 💪');
        }else{
          built.push(c);pool[btn.dataset.i]=null;
          if(built.length===word.length){
            if(built.join('')===word){score++;draw('صحيح! 🎉 '+word);speak(w.word);setTimeout(()=>{r++;step();},1200);}
            else{draw('ليست صحيحة، حاول مجددًا 💪');setTimeout(()=>{built=[];pool=shuffle(word.split(''));draw();},1100);}
          }else draw();
        }
      });
    }
    draw();
  }
  step();
}
// ---------- الاختبارات ----------
function examsView(){
  app.innerHTML='<div class="list">'+DATA.examGrades.map(g=>{
    return [1,2].map(term=>{
      const key=g.grade*10+term,best=prog.exams[key];
      return `<div class="row" data-g="${g.grade}" data-t="${term}"><div class="ic">${g.emoji}</div>
       <div class="grow"><h3>${g.titleAr} — ${term===1?'الفصل الدراسي الأول':'الفصل الدراسي الثاني'}</h3>
       <p>${esc(term===1?g.term1Ar:g.term2Ar)}</p></div>
       ${best?`<span class="badge">${'⭐'.repeat(examStars(best[0],best[1]))} ${best[0]}/${best[1]}</span>`:''}</div>`;
    }).join('');
  }).join('')+'</div><p class="center">كل اختبار 20 سؤالًا من المنهج، والأسئلة تتجدد كل محاولة.</p>';
  app.querySelectorAll('[data-g]').forEach(el=>el.onclick=()=>{
    const g=DATA.examGrades.find(x=>x.grade==el.dataset.g),term=+el.dataset.t;
    go(()=>examView(g,term),'📝 '+g.titleAr+' — '+(term===1?'الفصل الأول':'الفصل الثاني'));});
}
function examView(g,term){
  const key=String(g.grade*10+term);
  const words=DATA.curriculumWords[key],grammar=DATA.curriculumGrammar[key];
  const qs=[];
  pick(words,4).forEach(w=>{
    const opts=shuffle([w.ar,...pick(words.filter(x=>x.ar!==w.ar),2).map(x=>x.ar)]);
    qs.push({en:w.word,ar:'ما معنى هذه الكلمة؟',emoji:w.emoji,options:opts,answer:opts.indexOf(w.ar)});});
  pick(words,3).forEach(w=>{
    const opts=shuffle([w,...pick(words.filter(x=>x.word!==w.word),2)]);
    qs.push({en:'',ar:'اسمع الكلمة واختر الصورة الصحيحة',listen:w.word,
      options:opts.map(o=>o.emoji+' '+o.ar),answer:opts.indexOf(w)});});
  pick(words.filter(w=>w.word.length>=3),3).forEach(w=>{
    const word=w.word.toUpperCase(),idx=1+Math.floor(Math.random()*(word.length-2));
    const shown=word.split('').map((c,i)=>i===idx?'_':c).join(' ');
    const opts=shuffle([word[idx],...pick('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c=>c!==word[idx]),2)]);
    qs.push({en:shown,ar:'ما الحرف الناقص؟ ('+w.ar+')',emoji:w.emoji,options:opts,answer:opts.indexOf(word[idx])});});
  pick(words.filter(w=>w.word.length>=3),3).forEach(w=>{
    const word=w.word.toUpperCase();
    let scrambled;do{scrambled=shuffle(word.split('')).join(' ');}while(scrambled.replace(/ /g,'')===word);
    const wrongs=pick(words.filter(x=>x.word!==w.word),2).map(x=>x.word);
    const opts=shuffle([w.word,...wrongs]);
    qs.push({en:scrambled,ar:'رتّب الحروف: أي كلمة تتكوّن؟ ('+w.ar+')',emoji:w.emoji,options:opts,answer:opts.indexOf(w.word)});});
  pick(grammar,7).forEach(q=>qs.push({...q}));
  quizView(shuffle(qs),score=>{
    const k=g.grade*10+term,old=prog.exams[k];
    if(!old||score>old[0])prog.exams[k]=[score,20];
    saveProg();
  },'انتهى الاختبار! 🎓');
}
// ---------- القصص ----------
function storiesView(){
  app.innerHTML='<div class="list">'+stories.map(s=>`<div class="row" data-id="${esc(s.id)}">
    <div class="ic">${s.emoji}</div><div class="grow"><h3>${esc(s.titleAr)}</h3>
    <p class="en">${esc(s.titleEn)} • ${esc(s.levelAr)}</p></div>
    ${prog.stories.includes(s.id)?'<span class="badge">✅ قرأتها</span>':''}</div>`).join('')+'</div>';
  app.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>{
    const s=stories.find(x=>x.id===el.dataset.id);go(()=>storyView(s),'📖 '+s.titleAr);});
}
function storyView(s){
  let showAr=false;
  function draw(){
    app.innerHTML=`<div class="center"><div class="big-emoji">${s.emoji}</div>
     <h2 class="en center">${esc(s.titleEn)}</h2></div>
     <button class="btn" id="read-all">🔊 اقرأ لي القصة</button>
     <button class="btn ghost" id="toggle-ar">${showAr?'إخفاء الترجمة':'إظهار الترجمة العربية'}</button>
     ${s.sentences.map((x,i)=>`<div class="sentence" data-i="${i}">
       <div class="en">${x.emoji} ${esc(x.en)}</div>${showAr?`<div class="ar">${esc(x.ar)}</div>`:''}</div>`).join('')}
     <button class="btn" id="qs">✏️ أسئلة الفهم</button>`;
    $('#read-all').onclick=()=>{speechSynthesis.cancel();
      s.sentences.forEach(x=>{const u=new SpeechSynthesisUtterance(x.en);u.lang='en-US';u.rate=0.85;speechSynthesis.speak(u);});};
    $('#toggle-ar').onclick=()=>{showAr=!showAr;draw();};
    app.querySelectorAll('.sentence').forEach(el=>el.onclick=()=>speak(s.sentences[el.dataset.i].en));
    $('#qs').onclick=()=>go(()=>quizView(s.questions,score=>{
      if(score>0&&!prog.stories.includes(s.id))prog.stories.push(s.id);saveProg();
    },'أحسنت يا قارئ! 📖'),'✏️ أسئلة: '+s.titleAr);
  }
  draw();
}
// ---------- الأهل والمزامنة ----------
function familyCode(){return localStorage.getItem('ek_code')||'';}
function parentsView(){
  const code=familyCode();
  app.innerHTML=`<div class="teacher">
   <p>رمز عائلي واحد يزامن تقدم الطفل بين الآيفون وأندرويد: الدروس والنجوم والقصص والاختبارات.</p>
   ${code?`<p class="center" style="font-size:26px"><b class="en">${esc(code)}</b></p>
     <button class="btn" id="sync">☁️ مزامنة الآن</button>`
   :`<button class="btn" id="gen">إنشاء رمز عائلي جديد</button>`}
   <p>أو أدخل رمزًا موجودًا من جهاز آخر:</p>
   <input type="text" id="code-in" maxlength="8" placeholder="ABCD1234">
   <button class="btn ghost" id="use">استخدام هذا الرمز والمزامنة</button>
   <div class="feedback" id="st"></div></div>`;
  const st=m=>{$('#st').textContent=m;};
  const gen=$('#gen');if(gen)gen.onclick=()=>{
    const abc='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let c='';
    const rnd=new Uint32Array(8);crypto.getRandomValues(rnd);
    for(let i=0;i<8;i++)c+=abc[rnd[i]%abc.length];
    localStorage.setItem('ek_code',c);parentsView();syncNow(st);};
  const sy=$('#sync');if(sy)sy.onclick=()=>syncNow(st);
  $('#use').onclick=()=>{
    const v=$('#code-in').value.trim().toUpperCase();
    if(v.length<4)return st('أدخل الرمز كاملًا');
    localStorage.setItem('ek_code',v);parentsView();syncNow(m=>{const e=$('#st');if(e)e.textContent=m;});};
}
async function docPath(code){
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code.trim().toUpperCase()));
  const hash=[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,32);
  return 'users/englishkids_'+hash+'/progress/main';
}
function fsUrl(path){return `https://firestore.googleapis.com/v1/projects/${DATA.firebase.project}/databases/(default)/documents/${path}?key=${DATA.firebase.apiKey}`;}
function mergeRemote(r){
  (r.passed||[]).forEach(id=>{if(!prog.passed.includes(id))prog.passed.push(id);});
  (r.stories||[]).forEach(id=>{if(!prog.stories.includes(id))prog.stories.push(id);});
  for(const k in (r.best||{})){const v=r.best[k];if(!prog.best[k]||v[0]>prog.best[k][0])prog.best[k]=v;}
  for(const k in (r.exams||{})){const v=r.exams[k];if(!prog.exams[k]||v[0]>prog.exams[k][0])prog.exams[k]=v;}
  prog.gameStars=Math.max(prog.gameStars||0,r.gameStars||0);
}
let syncing=false;
async function syncNow(report){
  const code=familyCode();if(!code||syncing)return;syncing=true;
  try{
    const path=await docPath(code);
    const res=await fetch(fsUrl(path));
    if(res.ok){const j=await res.json();const s=j.fields?.json?.stringValue;if(s)mergeRemote(JSON.parse(s));}
    else if(res.status!==404)throw new Error(res.status);
    const payload={exams:prog.exams,passed:prog.passed,best:prog.best,gameStars:prog.gameStars||0,stories:prog.stories,updatedAt:Date.now()};
    const put=await fetch(fsUrl(path),{method:'PATCH',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({fields:{json:{stringValue:JSON.stringify(payload)}}})});
    if(!put.ok)throw new Error(put.status);
    localStorage.setItem('ek_progress',JSON.stringify(prog));renderStars();
    if(report)report('تم حفظ التقدم ومزامنته ☁️');
  }catch(e){if(report)report('تعذّرت المزامنة، تأكد من الإنترنت');}
  syncing=false;
}
let pushTimer=null;
function pushSoon(){if(!familyCode())return;clearTimeout(pushTimer);pushTimer=setTimeout(()=>syncNow(),1500);}
// ---------- المحتوى عن بُعد ----------
async function fetchRemote(){
  try{
    const [lRes,sRes]=await Promise.all([
      fetch(fsUrl('users/public_config/englishKids/content')),
      fetch(fsUrl('users/public_config/englishKids/stories'))]);
    if(lRes.ok){const j=await lRes.json();const s=j.fields?.json?.stringValue;
      if(s){const extra=JSON.parse(s).extraLessons||[];
        const ids=new Set(lessons.map(l=>l.id));
        extra.forEach(l=>{if(!ids.has(l.id)&&l.examples?.length&&l.quiz?.length)lessons.push(l);});}}
    if(sRes.ok){const j=await sRes.json();const s=j.fields?.json?.stringValue;
      if(s){const remote=JSON.parse(s).stories||[];
        const ids=new Set(stories.map(x=>x.id));
        remote.forEach(x=>{if(!ids.has(x.id))stories.push(x);});}}
  }catch(e){}
  if(stack.length===1)homeView();
}
// ---------- البدء ----------
fetch('data.json').then(r=>r.json()).then(d=>{
  DATA=d;lessons=[...d.lessons];stories=[...d.stories];
  renderStars();home();fetchRemote();
  if(familyCode())syncNow();
}).catch(()=>{app.innerHTML='<p class="center">تعذّر تحميل المحتوى، حدّث الصفحة.</p>';});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
