'use strict';
// سجل مؤقّتات عام: أي setTimeout مؤجل (نطق/خطوة لعبة) يُلغى عند مغادرة الشاشة
const _nativeSetTimeout=window.setTimeout.bind(window);
const _timers=new Set();
window.setTimeout=(fn,ms,...args)=>{const id=_nativeSetTimeout(()=>{_timers.delete(id);fn(...args);},ms);_timers.add(id);return id;};
function clearAllTimers(){_timers.forEach(id=>clearTimeout(id));_timers.clear();}
function stopSpeech(){try{speechSynthesis.cancel();}catch(e){} if(typeof setSpeaking==='function')setSpeaking(0);}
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
// زر إيقاف عائم يظهر أثناء أي نطق
let speakingCount=0;
const stopBtn=document.createElement('button');
stopBtn.id='stop-speech';stopBtn.textContent='⏹️ إيقاف الصوت';stopBtn.hidden=true;
stopBtn.onclick=()=>{clearAllTimers();stopSpeech();};
document.body.appendChild(stopBtn);
function setSpeaking(n){speakingCount=Math.max(0,n);stopBtn.hidden=speakingCount===0;}
function utterance(text,rate){
  const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=rate;
  const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('en'));if(v)u.voice=v;
  u.onend=u.onerror=()=>setSpeaking(speakingCount-1);
  return u;
}
function speak(text,rate=0.85){try{speechSynthesis.cancel();setSpeaking(1);
  speechSynthesis.speak(utterance(text,rate));}catch(e){setSpeaking(0);}}
function speakAll(sentences){try{speechSynthesis.cancel();setSpeaking(sentences.length);
  sentences.forEach(x=>speechSynthesis.speak(utterance(x.en,0.85)));}catch(e){setSpeaking(0);}}
let stack=[],cleanup=null;
function go(fn,title){stack.push({fn,title});render(fn,title);}
function render(fn,title){if(cleanup){try{cleanup();}catch(e){}cleanup=null;}
  clearAllTimers();stopSpeech();
  titleEl.textContent=title;backBtn.hidden=stack.length<=1;window.scrollTo(0,0);fn();}
backBtn.onclick=()=>{stack.pop();const t=stack[stack.length-1];if(t)render(t.fn,t.title);};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeech();});
window.addEventListener('pagehide',stopSpeech);
function home(){stack=[{fn:homeView,title:'🔤 معلّم الإنجليزية'}];render(homeView,'🔤 معلّم الإنجليزية');}
function homeView(){
  app.innerHTML=`<div class="hero"><div class="big">🦊🌈</div><h1>معلّم الإنجليزية للأطفال</h1>
  <p>🎈 أهلًا بطل! رحلتك المرحة لتعلم الإنجليزية</p>
  <p>✅ ${prog.passed.length}/${lessons.length} درسًا • ⭐ ${totalStars()} نجمة</p>
  <div class="progress"><div style="width:${lessons.length?prog.passed.length/lessons.length*100:0}%"></div></div></div>
  <div class="card wide teal" id="c-alpha"><div class="ic">🔤</div><div><h2>المرحلة الأولية: الحروف <span class="en">A-Z</span></h2><p>اسم الحرف وصوته وكيف يُنطق في الكلمات</p></div></div>
  <div class="card wide purple" id="c-numbers"><div class="ic">🔢</div><div><h2>الأرقام من 1 إلى 100</h2><p>اضغط الرقم واسمع نطقه بالإنجليزية</p></div></div>
  <div class="grid">
   <div class="card" id="c-lessons"><div class="ic">📚</div><h2>الدروس</h2><p>${lessons.length} درسًا بالصور والصوت</p></div>
   <div class="card" id="c-games"><div class="ic">🎮</div><h2>العب وتعلّم!</h2><p>9 ألعاب تعليمية</p></div>
   <div class="card" id="c-exams"><div class="ic">📝</div><h2>اختبارات الصفوف</h2><p>الرابع والخامس والسادس</p></div>
   <div class="card" id="c-stories"><div class="ic">📖</div><h2>قصص إنجليزية</h2><p>اقرأ واسمع واكسب النجوم</p></div>
   <div class="card" id="c-comp"><div class="ic">✍️</div><h2>التعبير والمراجعة</h2><p>الصف السادس • تعبير ومراجعة وقاموس</p></div>
  </div>
  <button class="btn ghost" id="c-parents">☁️ للأهل: حفظ التقدم برمز عائلي</button>
  <button class="btn ghost" id="c-feedback">💌 تواصل معنا</button>
  <div class="install">📱 <b>للتثبيت على آيفون:</b> افتح الصفحة في سفاري، اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية».</div>`;
  $('#c-alpha').onclick=()=>go(alphabetView,'🔤 المرحلة الأولية: الحروف');
  $('#c-numbers').onclick=()=>go(numbersView,'🔢 الأرقام من 1 إلى 100');
  $('#c-lessons').onclick=()=>go(stagesView,'📚 الدروس');
  $('#c-games').onclick=()=>go(gamesView,'🎮 الألعاب');
  $('#c-exams').onclick=()=>go(examsView,'📝 اختبارات الصفوف');
  $('#c-stories').onclick=()=>go(storiesView,'📖 القصص');
  $('#c-comp').onclick=()=>go(compHubView,'✍️ التعبير والمراجعة');
  $('#c-parents').onclick=()=>go(parentsView,'👨‍👩‍👧 للأهل');
  $('#c-feedback').onclick=()=>go(feedbackView,'💌 تواصل معنا');
}
// ---------- المرحلة الأولية: الحروف (نفس محتوى أندرويد) ----------
const LETTER_NAME={A:'ay',B:'bee',C:'see',D:'dee',E:'ee',F:'eff',G:'jee',H:'aitch',I:'eye',J:'jay',K:'kay',L:'el',M:'em',N:'en',O:'oh',P:'pee',Q:'cue',R:'ar',S:'ess',T:'tee',U:'you',V:'vee',W:'double you',X:'ex',Y:'why',Z:'zee'};
const ALPHABET=[
 ['A','ah','صوته قصير مثل (أ)','Apple','🍎','تفاحة'],['B','buh','صوته مثل (ب)','Ball','⚽','كرة'],
 ['C','kuh','صوته مثل (ك)','Cat','🐱','قطة'],['D','duh','صوته مثل (د)','Dog','🐶','كلب'],
 ['E','eh','صوته قصير مثل (إ)','Egg','🥚','بيضة'],['F','fuh','صوته مثل (ف)','Fish','🐟','سمكة'],
 ['G','guh','صوته مثل (ج) مصرية','Goat','🐐','ماعز'],['H','huh','صوته مثل (هـ)','Hat','🎩','قبعة'],
 ['I','ih','صوته قصير مثل (إ) خفيفة','Igloo','🧊','بيت ثلجي'],['J','juh','صوته مثل (ج)','Juice','🧃','عصير'],
 ['K','kuh','صوته مثل (ك)','Kite','🪁','طائرة ورقية'],['L','luh','صوته مثل (ل)','Lion','🦁','أسد'],
 ['M','muh','صوته مثل (م)','Moon','🌙','قمر'],['N','nuh','صوته مثل (ن)','Nose','👃','أنف'],
 ['O','oh','صوته مثل (أو) قصيرة','Orange','🍊','برتقالة'],['P','puh','صوته مثل (پ) خفيفة','Pen','🖊️','قلم'],
 ['Q','kwuh','صوته مثل (كو)','Queen','👸','ملكة'],['R','ruh','صوته مثل (ر)','Rabbit','🐰','أرنب'],
 ['S','suh','صوته مثل (س)','Sun','☀️','شمس'],['T','tuh','صوته مثل (ت)','Tiger','🐯','نمر'],
 ['U','uh','صوته قصير مثل (أ) خفيفة','Umbrella','☂️','مظلة'],['V','vuh','صوته مثل (ڤ)','Van','🚐','شاحنة صغيرة'],
 ['W','wuh','صوته مثل (و)','Water','💧','ماء'],['X','ks','صوته مثل (كس) في آخر الكلمة','Box','📦','صندوق'],
 ['Y','yuh','صوته مثل (ي)','Yellow','💛','أصفر'],['Z','zuh','صوته مثل (ز)','Zebra','🦓','حمار وحشي']];
const PASTELS=['#fff3e0','#e8f5e9','#e3f2fd','#fce4ec','#f3e5f5','#fff8e1','#e0f2f1','#f1f8e9'];
function alphabetView(){
  let timers=[],playing=false;
  const clearTimers=()=>{timers.forEach(clearTimeout);timers=[];};
  cleanup=()=>{clearTimers();};
  app.innerHTML=`<p class="intro">لكل حرف ثلاثة أزرار: اسم الحرف، وصوت الحرف، وكلمة تبدأ به. اضغط واسمع وكرّر بصوت عالٍ يا بطل! 🎈</p>
   <button class="btn teal-btn" id="play-all">🔊 اسمع الحروف كلها <span class="en">A-Z</span></button>
   <div class="bigshow" id="big" hidden></div>
   <div class="alpha-grid">${ALPHABET.map((L,i)=>`<div class="alpha-card" id="alpha-${L[0]}" style="background:${PASTELS[i%PASTELS.length]}">
     <div class="alpha-letter">${L[0]} ${L[0].toLowerCase()}</div>
     <div class="alpha-sound">${L[2]}</div>
     <div class="alpha-emoji">${L[4]}</div>
     <div class="alpha-word">${L[3]}</div><div class="alpha-ar">${L[5]}</div>
     <button class="snd" data-l="${i}" data-k="name">🔊 اسم الحرف</button>
     <button class="snd" data-l="${i}" data-k="sound">🔊 صوت الحرف</button>
     <button class="snd" data-l="${i}" data-k="word">🔊 الكلمة</button></div>`).join('')}</div>
   <p class="center">🌟 أحسنت! بعد الحروف ابدأ المرحلة الأولى من الدروس 🌟</p>`;
  const big=$('#big');
  function show(L){
    app.querySelectorAll('.alpha-card').forEach(c=>c.classList.remove('current'));
    const card=$('#alpha-'+L[0]);if(card){card.classList.add('current');
      if(playing)card.scrollIntoView({block:'center',behavior:'smooth'});}
    big.hidden=false;
    big.innerHTML=`<div class="bigshow-hint">👂 استمع وانظر 👀</div>
      <div class="bigshow-main">${L[0]} ${L[0].toLowerCase()}</div>
      <div class="bigshow-sub">${L[4]} <span class="en">${L[3]}</span> — ${L[5]}</div>`;
  }
  function hide(){big.hidden=true;app.querySelectorAll('.alpha-card').forEach(c=>c.classList.remove('current'));}
  function showOne(L,text,rate){
    clearTimers();playing=false;$('#play-all').textContent='🔊 اسمع الحروف كلها A-Z';
    $('#play-all').classList.remove('stop');
    show(L);speak(text,rate);
    timers.push(setTimeout(hide,2200));
  }
  app.querySelectorAll('.snd').forEach(b=>b.onclick=()=>{
    const L=ALPHABET[b.dataset.l];
    if(b.dataset.k==='name')showOne(L,LETTER_NAME[L[0]],0.95);
    else if(b.dataset.k==='sound')showOne(L,L[1],0.7);
    else showOne(L,L[3],0.7);
  });
  $('#play-all').onclick=()=>{
    if(playing){clearTimers();playing=false;hide();
      try{speechSynthesis.cancel();}catch(e){}
      $('#play-all').textContent='🔊 اسمع الحروف كلها A-Z';$('#play-all').classList.remove('stop');return;}
    clearTimers();playing=true;
    $('#play-all').textContent='⏹ إيقاف الاستماع';$('#play-all').classList.add('stop');
    ALPHABET.forEach((L,i)=>timers.push(setTimeout(()=>{
      show(L);speak(LETTER_NAME[L[0]],0.95);
      if(i===ALPHABET.length-1)timers.push(setTimeout(()=>{
        playing=false;hide();$('#play-all').textContent='🔊 اسمع الحروف كلها A-Z';
        $('#play-all').classList.remove('stop');},1500));
    },i*1500)));
  };
}
// ---------- الأرقام 1-100 (نفس محتوى أندرويد) ----------
function numberName(n){
  const ones=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  if(n<20)return ones[n];
  if(n<100)return n%10===0?tens[n/10|0]:tens[n/10|0]+'-'+ones[n%10];
  return 'one hundred';
}
function numbersView(){
  let timers=[],playing=false;
  const clearTimers=()=>{timers.forEach(clearTimeout);timers=[];};
  cleanup=()=>{clearTimers();};
  const groups=[[1,20],[21,40],[41,60],[61,80],[81,100]];
  app.innerHTML=`<p class="intro">اضغط أي رقم واسمع نطقه بالإنجليزية، وكرّره بصوت عالٍ! 🎈</p>
   <button class="btn purple-btn" id="play-10">🔊 اسمع من 1 إلى 10</button>
   <div class="bigshow purple-show" id="big" hidden></div>
   ${groups.map(g=>`<div class="num-head"><h3>الأرقام ${g[0]} - ${g[1]}</h3>
     <button class="snd small" data-range="${g[0]}-${g[1]}">🔊 اسمع المجموعة</button></div>
     <div class="num-grid">${Array.from({length:g[1]-g[0]+1},(_,i)=>g[0]+i).map(n=>
       `<button class="num-card" id="num-${n}" style="background:${PASTELS[n%PASTELS.length]}">
        <span class="num-n">${n}</span><span class="num-w">${numberName(n)}</span><span>🔊</span></button>`).join('')}</div>`).join('')}
   <p class="center">🌟 ممتاز يا بطل! صرت تعرف الأرقام حتى مئة 🌟</p>`;
  const big=$('#big'),playBtn=$('#play-10');
  function show(n){
    app.querySelectorAll('.num-card').forEach(c=>c.classList.remove('current'));
    const card=$('#num-'+n);if(card){card.classList.add('current');
      if(playing)card.scrollIntoView({block:'center',behavior:'smooth'});}
    big.hidden=false;
    big.innerHTML=`<div class="bigshow-hint">👂 استمع وانظر 👀</div>
      <div class="bigshow-main">${n}</div><div class="bigshow-sub en">${numberName(n)}</div>`;
  }
  function hide(){big.hidden=true;app.querySelectorAll('.num-card').forEach(c=>c.classList.remove('current'));}
  function stop(){clearTimers();playing=false;hide();
    try{speechSynthesis.cancel();}catch(e){}
    playBtn.textContent='🔊 اسمع من 1 إلى 10';playBtn.classList.remove('stop');}
  function playRange(a,b){
    clearTimers();playing=true;
    playBtn.textContent='⏹ إيقاف الاستماع';playBtn.classList.add('stop');
    let t=0;
    for(let n=a;n<=b;n++){
      const delay=numberName(n).length>9?1900:1500;
      timers.push(setTimeout(()=>{show(n);speak(numberName(n),0.7);},t));
      t+=delay;
    }
    timers.push(setTimeout(stop,t));
  }
  playBtn.onclick=()=>playing?stop():playRange(1,10);
  app.querySelectorAll('[data-range]').forEach(b=>b.onclick=()=>{
    const[a,z]=b.dataset.range.split('-').map(Number);playRange(a,z);});
  app.querySelectorAll('.num-card').forEach(c=>c.onclick=()=>{
    const n=+c.id.slice(4);clearTimers();playing=false;
    playBtn.textContent='🔊 اسمع من 1 إلى 10';playBtn.classList.remove('stop');
    show(n);speak(numberName(n),0.7);
    timers.push(setTimeout(hide,2400));
  });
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
  const maxPassedIdx=Math.max(-1,...lessons.map((l,i)=>prog.passed.includes(l.id)?i:-1));
  app.innerHTML='<div class="list">'+ls.map(l=>{
    const idx=lessons.indexOf(l),done=prog.passed.includes(l.id);
    const unlocked=done||idx<=maxPassedIdx+1,b=prog.best[l.id];
    return `<div class="row ${unlocked?'':'locked'}" data-id="${esc(l.id)}" data-locked="${unlocked?0:1}">
    <div class="ic">${unlocked?(l.examples[0]?.emoji||'⭐'):'🔒'}</div>
    <div class="grow"><h3>${esc(l.titleAr)}</h3><p class="en">${esc(l.titleEn)}</p></div>
    ${done?'<span class="badge">✅ أنجزته'+(b?' ⭐ '+b[0]+'/'+b[1]:'')+'</span>':unlocked?'':'<span class="badge lock">🔒 أكمل الدرس السابق</span>'}</div>`;}).join('')+'</div>';
  app.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>{
    if(el.dataset.locked==='1')return;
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
  lessons.forEach(l=>l.examples.forEach(e=>{if(/^[A-Za-z]{3,8}$/.test(e.word)&&e.ar)seen.set(e.word.toLowerCase(),e);}));
  return [...seen.values()];
}
function gamesView(){
  const games=[
    ['🖼️','مطابقة الصورة','شاهد الصورة واختر الكلمة الصحيحة',matchGame],
    ['🎧','استمع واختر','اسمع الكلمة واختر صورتها',listenGame],
    ['🔡','رتّب الحروف','رتّب حروف الكلمة بالترتيب الصحيح',orderGame],
    ['🧠','ذاكرة الكلمات','اقلب البطاقات وطابق الصورة مع كلمتها',memoryGame],
    ['❓','الحرف الناقص','ما الحرف الناقص في الكلمة؟',missingGame],
    ['💡','ما معنى الكلمة؟','شاهد المعنى العربي واختر الكلمة الإنجليزية',meaningGame],
    ['🎈','بالونات الكلمات','فرقع البالون الذي يحمل الكلمة الصحيحة',balloonsGame],
    ['🔤','اسمع واكتب','اسمع الكلمة واضغط حروفها بالترتيب',dictationGame],
    ['⏱️','سباق الصور','كم صورة تعرف في 60 ثانية؟',raceGame]];
  app.innerHTML=`<p class="intro">نجوم الألعاب: ⭐ ${prog.gameStars||0}<br>كل إجابة صحيحة تمنحك نجمة!</p>
   <div class="list">`+games.map((g,i)=>`<div class="row" data-g="${i}">
    <div class="ic">${g[0]}</div><div class="grow"><h3>${g[1]}</h3><p>${g[2]}</p>
    <p>5 جولات • ⭐ نجمة لكل إجابة صحيحة</p></div></div>`).join('')+'</div>';
  app.querySelectorAll('[data-g]').forEach(el=>el.onclick=()=>{
    const g=games[el.dataset.g];go(g[3],g[0]+' '+g[1]);});
}
function gameDone(score,total,again,note){
  prog.gameStars=(prog.gameStars||0)+score;saveProg();
  app.innerHTML=`<div class="q center"><div class="big-emoji">🎉🦊</div><h2>أحسنت! جمعت ${score} نجوم ⭐</h2>
   ${note?`<p>${note}</p>`:total?`<p style="font-size:22px">نتيجتك: <b>${score} من ${total}</b></p>`:''}
   ${again?'<button class="btn" id="again">العب مرة أخرى 🔁</button>':''}
   <button class="btn ghost" id="done">كل الألعاب 🎮</button></div>`;
  if(again)$('#again').onclick=again;
  $('#done').onclick=()=>backBtn.onclick();
}
function matchGame(){
  const words=allWords();
  const qs=pick(words,5).map(w=>{
    const opts=shuffle([w.word,...pick(words.filter(x=>x.word!==w.word),2).map(x=>x.word)]);
    return {en:'',ar:'ما اسم هذه الصورة بالإنجليزية؟',emoji:w.emoji,options:opts,answer:opts.indexOf(w.word)};});
  quizView(qs,s=>{prog.gameStars=(prog.gameStars||0)+s;saveProg();},'أحسنت يا بطل! 🎉');
}
function meaningGame(){
  const words=allWords();
  const qs=pick(words,5).map(w=>{
    const opts=shuffle([w.word,...pick(words.filter(x=>x.word!==w.word),2).map(x=>x.word)]);
    return {en:'',ar:'ما الكلمة الإنجليزية التي تعني: '+w.ar+'؟',emoji:'💡',options:opts,answer:opts.indexOf(w.word)};});
  quizView(qs,s=>{prog.gameStars=(prog.gameStars||0)+s;saveProg();},'أحسنت يا بطل! 🎉');
}
function memoryGame(){
  const words=pick(allWords(),6);
  const cards=shuffle(words.flatMap((w,i)=>[{w,i,kind:'emoji'},{w,i,kind:'word'}]));
  let open=[],matched=new Set(),moves=0,lock=false;
  function draw(){
    app.innerHTML=`<p class="intro">طابق الصورة مع كلمتها • وجدت ${matched.size} من 6 • المحاولات: ${moves}</p>
     <div class="mem-grid">${cards.map((c,idx)=>{
       const up=open.includes(idx)||matched.has(c.i);
       return `<button class="mem-card ${matched.has(c.i)?'matched':''}" data-i="${idx}" ${up?'disabled':''}>
         ${up?(c.kind==='emoji'?c.w.emoji:`<span class="en">${esc(c.w.word)}</span>`):'⭐'}</button>`;}).join('')}</div>
     <p class="center">كل زوج صحيح يقربك من 6 نجوم ⭐</p>`;
    app.querySelectorAll('.mem-card').forEach(b=>b.onclick=()=>{
      if(lock)return;const idx=+b.dataset.i;
      if(open.includes(idx))return;
      open.push(idx);
      if(open.length===2){
        moves++;const[a,z]=open;
        if(cards[a].i===cards[z].i&&cards[a].kind!==cards[z].kind){
          matched.add(cards[a].i);open=[];speak(cards[a].w.word);
          if(matched.size===6){draw();setTimeout(()=>gameDone(6,6,memoryGame,'أنهيت اللعبة في '+moves+' محاولة'),700);return;}
        }else{lock=true;draw();setTimeout(()=>{open=[];lock=false;draw();},900);return;}
      }
      draw();
    });
  }
  draw();
}
function balloonsGame(){
  const words=allWords(),rounds=pick(words,5);let r=0,score=0;
  function step(){
    if(r>=rounds.length)return gameDone(score,5,balloonsGame,'فرقعت البالونات الصحيحة 🎈');
    const w=rounds[r];
    const opts=shuffle([w,...pick(words.filter(x=>x.word!==w.word),3)]);
    app.innerHTML=`<div class="meta"><span>الجولة ${r+1} من 5</span><span>⭐ ${score}</span></div>
     <div class="q center"><div class="big-emoji">${w.emoji}</div>
     <p style="font-size:21px"><b>فرقع بالون كلمة: ${esc(w.ar)}</b></p>
     <button class="btn ghost" id="hear">🔊 اسمع الكلمة</button>
     <div class="balloons">${opts.map((o,i)=>`<button class="balloon b${i}" data-w="${esc(o.word)}">
       <span class="balloon-ic">🎈</span><span class="en">${esc(o.word)}</span></button>`).join('')}</div>
     <div class="feedback" id="fb"></div></div>`;
    $('#hear').onclick=()=>speak(w.word,0.7);
    app.querySelectorAll('.balloon').forEach(b=>b.onclick=()=>{
      app.querySelectorAll('.balloon').forEach(x=>x.disabled=true);
      if(b.dataset.w===w.word){score++;b.classList.add('good');$('#fb').textContent='صحيح! 🎉 '+w.word+' = '+w.ar;speak(w.word);}
      else{b.classList.add('bad');$('#fb').textContent='الصحيح: '+w.word+' = '+w.ar;
        app.querySelectorAll('.balloon').forEach(x=>{if(x.dataset.w===w.word)x.classList.add('good');});}
      setTimeout(()=>{r++;step();},1300);
    });
  }
  step();
}
function dictationGame(){
  const words=allWords().filter(w=>w.word.length<=7),rounds=pick(words,5);let r=0,score=0;
  function step(){
    if(r>=rounds.length)return gameDone(score,5,dictationGame,'كتبت الكلمات من سماعها 🔤');
    const w=rounds[r],word=w.word.toUpperCase();
    const extra=pick('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c=>!word.includes(c)),2);
    let pool=shuffle([...word.split(''),...extra]),built=[];
    function draw(msg=''){
      app.innerHTML=`<div class="meta"><span>الجولة ${r+1} من 5</span><span>⭐ ${score}</span></div>
       <div class="q center"><button class="hear-circle" id="hear">🔊</button>
       <p>اسمع الكلمة واضغط حروفها بالترتيب (${esc(w.ar)} ${w.emoji})</p>
       <div class="tiles">${word.split('').map((c,i)=>`<button class="tile slot ${built[i]?'':'empty'}">${built[i]||'_'}</button>`).join('')}</div>
       <div class="tiles">${pool.map((c,i)=>`<button class="tile" data-i="${i}" ${c===null?'disabled':''}>${c||''}</button>`).join('')}</div>
       <div class="feedback">${msg}</div>
       <button class="btn ghost" id="clear">🧹 مسح</button></div>`;
      $('#hear').onclick=()=>speak(w.word,0.7);
      $('#clear').onclick=()=>{built=[];pool=shuffle([...word.split(''),...extra]);draw();};
      app.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{
        const c=pool[b.dataset.i];if(!c)return;
        built.push(c);pool[b.dataset.i]=null;
        if(built.length===word.length){
          if(built.join('')===word){score++;draw('صحيح! 🎉 '+word);speak(w.word);setTimeout(()=>{r++;step();},1200);}
          else{draw('الصحيح: '+word+' = '+w.ar);setTimeout(()=>{r++;step();},1600);}
        }else draw();
      });
    }
    draw();speak(w.word,0.7);
  }
  step();
}
function raceGame(){
  const words=allWords();
  app.innerHTML=`<div class="q center"><div class="big-emoji">⏱️</div>
   <p style="font-size:21px">عندك 60 ثانية! شاهد الصورة واختر كلمتها بسرعة، وكل إجابة صحيحة نجمة (حتى 10 ⭐)</p>
   <button class="btn" id="start">ابدأ السباق 🏁</button></div>`;
  $('#start').onclick=()=>{
    let seconds=60,correct=0,streak=0,bestStreak=0,done=false;
    const timer=setInterval(()=>{seconds--;
      const el=$('#race-time');if(el){el.textContent=seconds;el.parentElement.style.color=seconds<=10?'#e53935':'';}
      if(seconds<=0)finish();},1000);
    cleanup=()=>clearInterval(timer);
    function finish(){
      if(done)return;done=true;clearInterval(timer);cleanup=null;
      gameDone(Math.min(10,correct),null,raceGame,'إجابات صحيحة: '+correct+' • أطول سلسلة: '+bestStreak+' 🔥');
    }
    function step(){
      if(done)return;
      const w=pick(words,1)[0];
      const opts=shuffle([w,...pick(words.filter(x=>x.word!==w.word),2)]);
      app.innerHTML=`<div class="meta"><span>⏱️ <span id="race-time">${seconds}</span> ثانية</span>
       <span>✅ ${correct} • 🔥 ${streak}</span></div>
       <div class="q center"><div class="big-emoji">${w.emoji}</div>
       <p><b>ما اسم هذه الصورة؟</b></p>
       ${opts.map(o=>`<button class="opt" data-w="${esc(o.word)}">${esc(o.word)}</button>`).join('')}</div>`;
      app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
        if(done)return;
        if(b.dataset.w===w.word){correct++;streak++;bestStreak=Math.max(bestStreak,streak);speak(w.word,0.7);}
        else streak=0;
        step();
      });
    }
    step();
  };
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
    qs.push({en:shown,ar:'ما الحرف الناقص؟',emoji:w.emoji,options:opts,answer:opts.indexOf(word[idx])});});
  pick(words.filter(w=>w.word.length>=3),3).forEach(w=>{
    const word=w.word.toUpperCase();
    let scrambled;do{scrambled=shuffle(word.split('')).join(' ');}while(scrambled.replace(/ /g,'')===word);
    const wrongs=pick(words.filter(x=>x.word!==w.word),2).map(x=>x.word);
    const opts=shuffle([w.word,...wrongs]);
    qs.push({en:scrambled,ar:'رتّب الحروف: أي كلمة تتكوّن؟',emoji:w.emoji,options:opts,answer:opts.indexOf(w.word)});});
  pick(grammar,7).forEach(q=>qs.push({...q,ar:q.options.some(o=>/[\u0600-\u06FF]/.test(o))?q.ar:''}));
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
    $('#read-all').onclick=()=>speakAll(s.sentences);
    $('#toggle-ar').onclick=()=>{showAr=!showAr;draw();};
    app.querySelectorAll('.sentence').forEach(el=>el.onclick=()=>speak(s.sentences[el.dataset.i].en));
    $('#qs').onclick=()=>go(()=>quizView(s.questions,score=>{
      if(score>0&&!prog.stories.includes(s.id))prog.stories.push(s.id);saveProg();
    },'أحسنت يا قارئ! 📖'),'✏️ أسئلة: '+s.titleAr);
  }
  draw();
}

// ---------- التعبير والمراجعة والقاموس (الصف السادس، فصل أول) ----------
const COMPOSITIONS=[{"id": "g6t1u1", "grade": 6, "term": 1, "unit": 1, "emoji": "🐪", "titleEn": "The Camel's Environment", "titleAr": "بيئة الجمل", "unitAr": "الوحدة 1: الكائنات الحية", "taskAr": "كتابة وصف لبيئة حيوان", "sentences": [{"en": "The camel lives in the desert.", "ar": "يعيش الجمل في الصحراء."}, {"en": "It is hot and dry.", "ar": "الجو حار وجاف."}, {"en": "There is a lot of sand and very little water.", "ar": "يوجد رمل كثير وماء قليل جدًا."}, {"en": "The camel has long legs and a hump to help it live well there.", "ar": "للجمل أرجل طويلة وسنام يساعدانه على العيش جيدًا هناك."}]}, {"id": "g6t1u2", "grade": 6, "term": 1, "unit": 2, "emoji": "🍕", "titleEn": "My Food Experiences", "titleAr": "تجاربي مع الطعام", "unitAr": "الوحدة 2: أسلوب الحياة", "taskAr": "كتابة منشور عن تجربة طعام", "sentences": [{"en": "Last week, I went to a restaurant.", "ar": "في الأسبوع الماضي، ذهبت إلى مطعم."}, {"en": "I tried pizza.", "ar": "جرّبت البيتزا."}, {"en": "It tasted delicious, and I liked it.", "ar": "كان طعمها لذيذًا، وأعجبتني."}, {"en": "I want to try it again.", "ar": "أريد تجربتها مرة أخرى."}]}, {"id": "g6t1u3", "grade": 6, "term": 1, "unit": 3, "emoji": "✉️", "titleEn": "An E-mail About Changing Interests", "titleAr": "بريد عن تغيّر الاهتمامات", "unitAr": "الوحدة 3: الاهتمامات", "taskAr": "كتابة بريد إلكتروني عن تغيّر الاهتمامات", "sentences": [{"en": "Hi Lama,", "ar": "مرحبًا لما،"}, {"en": "How are you?", "ar": "كيف حالك؟"}, {"en": "Before, I liked reading books, but now I like swimming.", "ar": "من قبل كنت أحب قراءة الكتب، لكن الآن أحب السباحة."}, {"en": "I started swimming one year ago.", "ar": "بدأت السباحة قبل سنة."}, {"en": "I really enjoy it!", "ar": "أستمتع بها حقًا!"}, {"en": "What about you?", "ar": "ماذا عنك؟"}, {"en": "Your friend, Rana", "ar": "صديقتك، رنا"}]}, {"id": "g6t1u4", "grade": 6, "term": 1, "unit": 4, "emoji": "📩", "titleEn": "My Unusual Message", "titleAr": "رسالتي الغريبة", "unitAr": "الوحدة 4: المهن", "taskAr": "كتابة حكاية عن رسالة غريبة أو مثيرة", "sentences": [{"en": "One day, I got a strange message.", "ar": "في يوم من الأيام، وصلتني رسالة غريبة."}, {"en": "A person asked me to click a link.", "ar": "طلب مني شخص الضغط على رابط."}, {"en": "My mom said it was phishing.", "ar": "قالت أمي إنه احتيال إلكتروني."}, {"en": "I felt scared, so I deleted it.", "ar": "شعرت بالخوف، فحذفتها."}]}];
const REVISION=[{"unit": 1, "en": "w__ng — What is the missing letter?", "ar": "أكمل الحرف الناقص: جناح", "options": ["i", "a", "o"], "answer": 0}, {"unit": 1, "en": "hea__y — What are the missing letters?", "ar": "ثقيل", "options": ["v", "b", "p"], "answer": 0}, {"unit": 1, "en": "Don't tou__h", "ar": "لا تلمس", "options": ["c", "s", "k"], "answer": 0}, {"unit": 1, "en": "e__tinct", "ar": "منقرض", "options": ["x", "s", "c"], "answer": 0}, {"unit": 1, "en": "___ animals live outside and find their own food and shelter.", "ar": "حيوانات برية", "options": ["Wild", "Pet", "Farm"], "answer": 0}, {"unit": 1, "en": "Most animals with ___ can fly.", "ar": "أجنحة", "options": ["wings", "legs", "fur"], "answer": 0}, {"unit": 1, "en": "A ___ can have colorful patterns on its wings.", "ar": "فراشة", "options": ["butterfly", "beetle", "tiger"], "answer": 0}, {"unit": 1, "en": "A ___ is a reptile that can hide its head and legs in its shell.", "ar": "سلحفاة برية", "options": ["tortoise", "alligator", "dinosaur"], "answer": 0}, {"unit": 1, "en": "The ___ is a heavy insect with hard wings.", "ar": "خنفساء", "options": ["beetle", "butterfly", "eagle"], "answer": 0}, {"unit": 1, "en": "The cat drinks the milk. (Passive)", "ar": "حوّل للمبني للمجهول", "options": ["The milk is drunk by the cat.", "The milk drinks the cat.", "The cat is drunk by the milk."], "answer": 0}, {"unit": 1, "en": "She bakes cookies. (Passive)", "ar": "المبني للمجهول", "options": ["Cookies are baked by her.", "Cookies bake her.", "She is baked by cookies."], "answer": 0}, {"unit": 1, "en": "They clean the room every day. (Passive)", "ar": "المبني للمجهول", "options": ["The room is cleaned every day.", "The room cleans them.", "They are cleaned every day."], "answer": 0}, {"unit": 1, "en": "Order: seen / cold / Butterflies / weather / aren't / in", "ar": "رتّب الجملة", "options": ["Butterflies aren't seen in cold weather.", "Cold butterflies aren't seen in weather.", "In cold aren't butterflies seen weather."], "answer": 0}, {"unit": 1, "en": "Amber is learning about creatures in school.", "ar": "صح أم خطأ؟ (قصة الحديقة)", "options": ["True ✅", "False ❌"], "answer": 0}, {"unit": 1, "en": "Oli really eats a beetle that he finds on a leaf.", "ar": "صح أم خطأ؟", "options": ["True ✅", "False ❌"], "answer": 1}, {"unit": 1, "en": "Look in the sky, it's an ___.", "ar": "نسر", "options": ["eagle", "camel", "pond"], "answer": 0}, {"unit": 1, "en": "Rabbits have soft ___.", "ar": "فراء", "options": ["fur", "nest", "journeys"], "answer": 0}, {"unit": 2, "en": "I cut my finger. I need a ___.", "ar": "ضمادة", "options": ["bandage", "soap", "knife"], "answer": 0}, {"unit": 2, "en": "I ___ my hand on the stove.", "ar": "أحرقت", "options": ["burned", "fell", "broke"], "answer": 0}, {"unit": 2, "en": "My arm really hurt. I think it's ___.", "ar": "مكسورة", "options": ["broken", "sore", "burned"], "answer": 0}, {"unit": 2, "en": "If you heat ice, ___.", "ar": "شرط صفري", "options": ["it melts.", "it will melt.", "it melted."], "answer": 0}, {"unit": 2, "en": "If it rains, the grass ___.", "ar": "شرط صفري", "options": ["gets wet.", "will gets wet.", "got wet yesterday."], "answer": 0}, {"unit": 2, "en": "If I study, I ___ the test.", "ar": "شرط أول", "options": ["will pass", "pass yesterday", "passes"], "answer": 0}, {"unit": 2, "en": "If it is sunny, we ___ to the park.", "ar": "شرط أول", "options": ["will go", "goes", "went"], "answer": 0}, {"unit": 2, "en": "Fahad and Omar made pancakes for energy.", "ar": "صح أم خطأ؟", "options": ["True ✅", "False ❌"], "answer": 0}, {"unit": 2, "en": "Fahad cooked the pancakes alone.", "ar": "صح أم خطأ؟", "options": ["True ✅", "False ❌"], "answer": 1}, {"unit": 2, "en": "___ is good for our bones.", "ar": "حليب", "options": ["Milk", "Jam", "Pepper"], "answer": 0}, {"unit": 2, "en": "There are (a few / a little) apples on the table.", "ar": "اختر الصحيح", "options": ["a few", "a little"], "answer": 0}, {"unit": 2, "en": "I only need (a few / a little) sugar for my tea.", "ar": "اختر الصحيح", "options": ["a few", "a little"], "answer": 1}, {"unit": 2, "en": "We have (a few / a little) time before the bus arrives.", "ar": "اختر الصحيح", "options": ["a few", "a little"], "answer": 1}, {"unit": 3, "en": "Don't be ___ over summer.", "ar": "لا تشعر بالملل", "options": ["bored", "online", "member"], "answer": 0}, {"unit": 3, "en": "Learn to play an ___.", "ar": "آلة موسيقية", "options": ["instrument", "invitation", "festival"], "answer": 0}, {"unit": 3, "en": "You can become a ___ of the band.", "ar": "عضو", "options": ["member", "prize", "drum"], "answer": 0}, {"unit": 3, "en": "How long ___ she played the piano?", "ar": "have / has", "options": ["has", "have"], "answer": 0}, {"unit": 3, "en": "She has played the piano ___ 2020.", "ar": "for / since", "options": ["since", "for"], "answer": 0}, {"unit": 3, "en": "I have liked music ___ five years.", "ar": "for / since", "options": ["for", "since"], "answer": 0}, {"unit": 3, "en": "They have had music classes online ___ seven months.", "ar": "for / since", "options": ["for", "since"], "answer": 0}, {"unit": 3, "en": "Victor started playing the violin when he was ___.", "ar": "كم كان عمره؟", "options": ["three years old", "seven years old", "ten years old"], "answer": 0}, {"unit": 3, "en": "I love to watch the moon at ___.", "ar": "منتصف الليل", "options": ["midnight", "pyramids", "magazines"], "answer": 0}, {"unit": 3, "en": "Have you ever ___ sushi?", "ar": "اختر الصحيح", "options": ["eaten", "eat"], "answer": 0}, {"unit": 4, "en": "An expert who designs programs and trains smart systems is an ___.", "ar": "خبير ذكاء اصطناعي", "options": ["AI specialist", "robotics engineer", "cybersecurity analyst"], "answer": 0}, {"unit": 4, "en": "A professional who protects networks and sensitive data is a ___.", "ar": "محلل أمن سيبراني", "options": ["cybersecurity analyst", "AI specialist", "video message"], "answer": 0}, {"unit": 4, "en": "While I ___ dinner, the phone rang.", "ar": "ماضٍ مستمر", "options": ["was cooking", "cooked", "cook"], "answer": 0}, {"unit": 4, "en": "She ___ a book when her friends arrived.", "ar": "ماضٍ مستمر", "options": ["was reading", "read", "is reading"], "answer": 0}, {"unit": 4, "en": "What ___ you doing at 8 PM last night?", "ar": "اختر الصحيح", "options": ["were", "did", "are"], "answer": 0}, {"unit": 4, "en": "Tom broke his arm while he ___ skateboard.", "ar": "ماضٍ مستمر", "options": ["was riding", "rode", "is riding"], "answer": 0}, {"unit": 4, "en": "There was a ___ in a tree down the road.", "ar": "حريق", "options": ["fire", "station", "officer"], "answer": 0}, {"unit": 4, "en": "The police ___ helps to fight crimes.", "ar": "ضابط", "options": ["officer", "missing", "fire"], "answer": 0}, {"unit": 4, "en": "The teacher ___ gave us the quiz is very kind.", "ar": "who / which", "options": ["who", "which"], "answer": 0}, {"unit": 4, "en": "This is the computer ___ I use every day.", "ar": "who / which", "options": ["which", "who"], "answer": 0}, {"unit": 4, "en": "Students ___ study hard get good grades.", "ar": "who / which", "options": ["who", "which"], "answer": 0},{"unit": 1, "en": "🦋 — What is this?", "ar": "", "options": ["butterfly", "beetle", "dinosaur"], "answer": 0},{"unit": 1, "en": "🪲 — What is this?", "ar": "", "options": ["butterfly", "beetle", "dinosaur"], "answer": 1},{"unit": 1, "en": "🦕 — What is this?", "ar": "", "options": ["butterfly", "beetle", "dinosaur"], "answer": 2},{"unit": 1, "en": "🐢 — What is this?", "ar": "", "options": ["tortoise", "butterfly", "beetle"], "answer": 0},{"unit": 1, "en": "🐅 — What is this?", "ar": "", "options": ["butterfly", "tiger", "beetle"], "answer": 1},{"unit": 1, "en": "🐊 — What is this?", "ar": "", "options": ["butterfly", "beetle", "alligator"], "answer": 2},{"unit": 1, "en": "look li__e — missing letter?", "ar": "", "options": ["k", "c", "g"], "answer": 0},{"unit": 1, "en": "creat__re — missing letter?", "ar": "", "options": ["o", "u", "a"], "answer": 1},{"unit": 1, "en": "Insects, animals, birds, and fish are all different kinds of ___.", "ar": "", "options": ["journeys", "nests", "creatures"], "answer": 2},{"unit": 1, "en": "The boy kicks the ball. (Passive)", "ar": "", "options": ["The ball is kicked by the boy.", "The ball kicks the boy.", "The boy is kicked by the ball."], "answer": 0},{"unit": 1, "en": "The teacher reads a story. (Passive)", "ar": "", "options": ["A story reads the teacher.", "A story is read by the teacher.", "The teacher is read by a story."], "answer": 1},{"unit": 1, "en": "Order: animals / found / wild / outside / ? / Are", "ar": "", "options": ["Wild animals are found outside?", "Are found wild animals outside?", "Are wild animals found outside?"], "answer": 2},{"unit": 1, "en": "Order: are / people / hunted / animals / by / Some", "ar": "", "options": ["Some animals are hunted by people.", "Some people are hunted by animals.", "Animals some are people hunted by."], "answer": 0},{"unit": 1, "en": "Order: aren't / creatures / eaten / animals / small / by / Big", "ar": "", "options": ["Small animals aren't eaten by big creatures.", "Big animals aren't eaten by small creatures.", "Big creatures aren't animals eaten by small."], "answer": 1},{"unit": 1, "en": "Amber identifies the animal in the water as a tortoise.", "ar": "", "options": ["False ❌", "True ✅"], "answer": 0},{"unit": 1, "en": "The tiger chases Oli and Amber all the way home.", "ar": "", "options": ["True ✅", "False ❌"], "answer": 1},{"unit": 1, "en": "Mom winks at Oli because he was playing a fun game.", "ar": "", "options": ["True ✅", "False ❌"], "answer": 0},{"unit": 1, "en": "Camels have long ___ in the desert.", "ar": "", "options": ["fur", "eagles", "journeys"], "answer": 2},{"unit": 1, "en": "The conservation center ___ endangered animals.", "ar": "", "options": ["looks after", "look after", "looking after"], "answer": 0},{"unit": 1, "en": "🪺 — What is this?", "ar": "", "options": ["camel", "nest", "octopus"], "answer": 1},{"unit": 1, "en": "🐪 — What is this?", "ar": "", "options": ["nest", "octopus", "camel"], "answer": 2},{"unit": 1, "en": "🐙 — What is this?", "ar": "", "options": ["octopus", "nest", "camel"], "answer": 0},{"unit": 1, "en": "🦢 — What is this?", "ar": "", "options": ["nest", "swan", "camel"], "answer": 1},{"unit": 1, "en": "💧 — What is this?", "ar": "", "options": ["nest", "camel", "pond"], "answer": 2},{"unit": 1, "en": "Order: the forest / the bears live. / This is / where", "ar": "", "options": ["This is the forest where the bears live.", "This is where the forest the bears live.", "The bears live this is where the forest."], "answer": 0},{"unit": 1, "en": "Order: a tree / the bird / I saw / where / built a nest.", "ar": "", "options": ["I saw the bird where a tree built a nest.", "I saw a tree where the bird built a nest.", "Where I saw a tree the bird built a nest."], "answer": 1},{"unit": 1, "en": "Order: a farm / cows give milk. / We visited / where", "ar": "", "options": ["We visited where a farm cows give milk.", "Cows give milk where we visited a farm.", "We visited a farm where cows give milk."], "answer": 2},{"unit": 2, "en": "🔪 — What is this?", "ar": "", "options": ["knife", "soap", "medicine"], "answer": 0},{"unit": 2, "en": "🧼 — What is this?", "ar": "", "options": ["knife", "soap", "medicine"], "answer": 1},{"unit": 2, "en": "💊 — What is this?", "ar": "", "options": ["knife", "soap", "medicine"], "answer": 2},{"unit": 2, "en": "🦵 — What is this?", "ar": "", "options": ["knee", "knife", "soap"], "answer": 0},{"unit": 2, "en": "☝️ — What is this?", "ar": "", "options": ["knife", "finger", "soap"], "answer": 1},{"unit": 2, "en": "🦶 — What is this?", "ar": "", "options": ["knife", "soap", "toe"], "answer": 2},{"unit": 2, "en": "fell o__er — missing letter?", "ar": "", "options": ["v", "f", "b"], "answer": 0},{"unit": 2, "en": "sor__ — missing letter?", "ar": "", "options": ["a", "e", "y"], "answer": 1},{"unit": 2, "en": "bro__en — missing letter?", "ar": "", "options": ["c", "g", "k"], "answer": 2},{"unit": 2, "en": "b__rned — missing letter?", "ar": "", "options": ["u", "a", "o"], "answer": 0},{"unit": 2, "en": "banda__e — missing letter?", "ar": "", "options": ["j", "g", "d"], "answer": 1},{"unit": 2, "en": "I cut my hand. It is really ___.", "ar": "", "options": ["broken", "burned", "sore"], "answer": 2},{"unit": 2, "en": "I ___ and hurt my leg.", "ar": "", "options": ["fell over", "burned", "cut"], "answer": 0},{"unit": 2, "en": "Order: get scared, / If dogs / they bark.", "ar": "", "options": ["If they bark, dogs get scared.", "If dogs get scared, they bark.", "Dogs if get scared, they bark."], "answer": 1},{"unit": 2, "en": "Order: is hungry, / meow. / If the cat / it will", "ar": "", "options": ["If it will meow, the cat is hungry.", "The cat if is hungry, it will meow.", "If the cat is hungry, it will meow."], "answer": 2},{"unit": 2, "en": "The brothers put fruit and nuts in the mix.", "ar": "", "options": ["True ✅", "False ❌"], "answer": 0},{"unit": 2, "en": "Mom and Dad ate all the pancakes.", "ar": "", "options": ["True ✅", "False ❌"], "answer": 1},{"unit": 2, "en": "The boys were late for their football match.", "ar": "", "options": ["True ✅", "False ❌"], "answer": 0},{"unit": 2, "en": "I love strawberry ___ with my bread.", "ar": "", "options": ["jam", "milk", "pepper"], "answer": 0},{"unit": 2, "en": "I like to eat ___ when I wake up.", "ar": "", "options": ["jam", "cereal", "pepper"], "answer": 1},{"unit": 2, "en": "The pizza is not spicy enough, we need more ___.", "ar": "", "options": ["cereal", "milk", "pepper"], "answer": 2},{"unit": 2, "en": "🧂 — What is this?", "ar": "", "options": ["salt", "spoon", "fork"], "answer": 0},{"unit": 2, "en": "🥄 — What is this?", "ar": "", "options": ["salt", "spoon", "fork"], "answer": 1},{"unit": 2, "en": "🍴 — What is this?", "ar": "", "options": ["salt", "spoon", "fork"], "answer": 2},{"unit": 2, "en": "🥚 — What is this?", "ar": "", "options": ["eggs", "salt", "spoon"], "answer": 0},{"unit": 2, "en": "🫒 — What is this?", "ar": "", "options": ["salt", "olives", "spoon"], "answer": 1},{"unit": 2, "en": "She has (a few / a little) books in her backpack.", "ar": "", "options": ["a little", "a few"], "answer": 1},{"unit": 2, "en": "The cat drank (a few / a little) milk from the bowl.", "ar": "", "options": ["a little", "a few"], "answer": 0},{"unit": 3, "en": "🥁 — What is this?", "ar": "", "options": ["violin", "drum", "oud"], "answer": 1},{"unit": 3, "en": "🎻 — What is this?", "ar": "", "options": ["drum", "oud", "violin"], "answer": 2},{"unit": 3, "en": "🪕 — What is this?", "ar": "", "options": ["oud", "drum", "violin"], "answer": 0},{"unit": 3, "en": "✉️ — What is this?", "ar": "", "options": ["drum", "invitation", "violin"], "answer": 1},{"unit": 3, "en": "🎹 — What is this?", "ar": "", "options": ["drum", "violin", "piano"], "answer": 2},{"unit": 3, "en": "🏆 — What is this?", "ar": "", "options": ["prize", "drum", "violin"], "answer": 0},{"unit": 3, "en": "onl__ne — missing letter?", "ar": "", "options": ["a", "i", "e"], "answer": 1},{"unit": 3, "en": "mem__er — missing letter?", "ar": "", "options": ["p", "d", "b"], "answer": 2},{"unit": 3, "en": "bor__d — missing letter?", "ar": "", "options": ["e", "a", "i"], "answer": 0},{"unit": 3, "en": "festi__al — missing letter?", "ar": "", "options": ["f", "v", "b"], "answer": 1},{"unit": 3, "en": "instr__ment — missing letter?", "ar": "", "options": ["o", "a", "u"], "answer": 2},{"unit": 3, "en": "Our school has ___ classes.", "ar": "", "options": ["online", "bored", "member"], "answer": 0},{"unit": 3, "en": "Join our music ___.", "ar": "", "options": ["instrument", "festival", "prize"], "answer": 1},{"unit": 3, "en": "How long ___ you liked music?", "ar": "", "options": ["have", "has"], "answer": 0},{"unit": 3, "en": "Order: that / has / she / How / known / tune / ? / long", "ar": "", "options": ["How long has she known that tune?", "How has she long known that tune?", "How long she has known that tune?"], "answer": 0},{"unit": 3, "en": "Order: you / How / the / have / violin / ? / long / played", "ar": "", "options": ["How have you long played the violin?", "How long have you played the violin?", "How long you have played the violin?"], "answer": 1},{"unit": 3, "en": "Order: long / had / How / lessons / ? / have / music / they", "ar": "", "options": ["How they have long had music lessons?", "How long they have had music lessons?", "How long have they had music lessons?"], "answer": 2},{"unit": 3, "en": "Order: been / long / you / at / the / have / festival / ? / How", "ar": "", "options": ["How long have you been at the festival?", "How you have long been at the festival?", "How long you have been at the festival?"], "answer": 0},{"unit": 3, "en": "She has known the tune ___ last week.", "ar": "", "options": ["for", "since"], "answer": 1},{"unit": 3, "en": "I have played the violin ___ I was seven.", "ar": "", "options": ["since", "for"], "answer": 0},{"unit": 3, "en": "I have been at the festival ___ two days.", "ar": "", "options": ["since", "for"], "answer": 1},{"unit": 3, "en": "What was Victor's main problem regarding his music?", "ar": "", "options": ["He could not play the violin.", "His classmates did not share his love for classical music.", "He had no violin."], "answer": 1},{"unit": 3, "en": "What musical style did the violin mix with Victor's tune?", "ar": "", "options": ["Rock", "Pop", "Jazz"], "answer": 2},{"unit": 3, "en": "Did the face on the violin ever appear again?", "ar": "", "options": ["No, it never appeared again.", "Yes, every day.", "Yes, at school."], "answer": 0},{"unit": 3, "en": "We sometimes do scientific ___ in our school.", "ar": "", "options": ["magazines", "experiments", "pyramids"], "answer": 1},{"unit": 3, "en": "We went to Egypt to see the ___.", "ar": "", "options": ["experiments", "midnight", "pyramids"], "answer": 2},{"unit": 3, "en": "My mom loves to read ___ in her free time.", "ar": "", "options": ["magazines", "pyramids", "experiments"], "answer": 0},{"unit": 3, "en": "♟️ — What is this?", "ar": "", "options": ["puzzle", "chess", "coins"], "answer": 1},{"unit": 3, "en": "🧩 — What is this?", "ar": "", "options": ["chess", "coins", "puzzle"], "answer": 2},{"unit": 3, "en": "🪙 — What is this?", "ar": "", "options": ["coins", "chess", "puzzle"], "answer": 0},{"unit": 3, "en": "📮 — What is this?", "ar": "", "options": ["chess", "stamps", "puzzle"], "answer": 1},{"unit": 3, "en": "🔺 — What is this?", "ar": "", "options": ["chess", "puzzle", "pyramids"], "answer": 2},{"unit": 3, "en": "I ___ been to London three times this year.", "ar": "", "options": ["has", "have"], "answer": 1},{"unit": 3, "en": "She ___ her keys yesterday.", "ar": "", "options": ["lost", "is losing"], "answer": 0},{"unit": 3, "en": "He ___ lived in that house for ten years.", "ar": "", "options": ["have", "has"], "answer": 1},{"unit": 3, "en": "She ___ many famous stories.", "ar": "", "options": ["wrote", "writes"], "answer": 0},{"unit": 3, "en": "correct → ___ (-ion)", "ar": "", "options": ["correcting", "correction", "correctness"], "answer": 1},{"unit": 3, "en": "invent → ___ (-ion)", "ar": "", "options": ["inventing", "inventness", "invention"], "answer": 2},{"unit": 3, "en": "educate → ___ (-ion)", "ar": "", "options": ["education", "educating", "educateness"], "answer": 0},{"unit": 3, "en": "react → ___ (-ion)", "ar": "", "options": ["reacting", "reaction", "reactness"], "answer": 1},{"unit": 3, "en": "reflect → ___ (-ion)", "ar": "", "options": ["reflecting", "reflectness", "reflection"], "answer": 2},{"unit": 4, "en": "🧑‍🚀 — What is this?", "ar": "", "options": ["astronaut", "AI", "Space"], "answer": 0},{"unit": 4, "en": "🤖 — What is this?", "ar": "", "options": ["astronaut", "AI", "Space"], "answer": 1},{"unit": 4, "en": "🌌 — What is this?", "ar": "", "options": ["astronaut", "AI", "Space"], "answer": 2},{"unit": 4, "en": "🌍 — What is this?", "ar": "", "options": ["Earth", "astronaut", "AI"], "answer": 0},{"unit": 4, "en": "🪐 — What is this?", "ar": "", "options": ["astronaut", "Planet", "AI"], "answer": 1},{"unit": 4, "en": "🚀 — What is this?", "ar": "", "options": ["astronaut", "AI", "Rocket"], "answer": 2},{"unit": 4, "en": "AI spe__ialist — missing letter?", "ar": "", "options": ["c", "s", "t"], "answer": 0},{"unit": 4, "en": "rob__tics engineer — missing letter?", "ar": "", "options": ["a", "o", "u"], "answer": 1},{"unit": 4, "en": "c__bersecurity analyst — missing letter?", "ar": "", "options": ["i", "e", "y"], "answer": 2},{"unit": 4, "en": "arti__icial intelligence — missing letter?", "ar": "", "options": ["f", "s", "v"], "answer": 0},{"unit": 4, "en": "vide__ message — missing letter?", "ar": "", "options": ["a", "o", "e"], "answer": 1},{"unit": 4, "en": "A technical expert who builds, tests, and maintains mechanical robots is a ___.", "ar": "", "options": ["AI specialist", "cybersecurity analyst", "robotics engineer"], "answer": 2},{"unit": 4, "en": "A technology that allows computers to simulate human thinking is ___.", "ar": "", "options": ["artificial intelligence", "video message", "robotics engineer"], "answer": 0},{"unit": 4, "en": "A visual recording sent electronically across distances is a ___.", "ar": "", "options": ["artificial intelligence", "video message", "AI specialist"], "answer": 1},{"unit": 4, "en": "They played football while it ___ to rain.", "ar": "", "options": ["started", "starts", "was starting"], "answer": 2},{"unit": 4, "en": "While he (explain) ___ the lesson, they were taking notes.", "ar": "", "options": ["was explaining", "explains", "explain"], "answer": 0},{"unit": 4, "en": "I (walk) ___ home when I saw a stray cat.", "ar": "", "options": ["walk", "was walking", "walks"], "answer": 1},{"unit": 4, "en": "They (watch) ___ TV when the lights suddenly went out.", "ar": "", "options": ["watch", "watches", "were watching"], "answer": 2},{"unit": 4, "en": "What (you / do) ___ when I called you yesterday?", "ar": "", "options": ["were you doing", "are you doing", "do you do"], "answer": 0},{"unit": 4, "en": "He (drop) ___ his phone while he was running in the park.", "ar": "", "options": ["was drop", "dropped", "drops"], "answer": 1},{"unit": 4, "en": "What special event was happening at school?", "ar": "", "options": ["Sports Day", "Science Fair", "Future Professions Day"], "answer": 2},{"unit": 4, "en": "Who is Amal's mom, and how was she dressed?", "ar": "", "options": ["She was dressed as an astronaut.", "She was dressed as a doctor.", "She was dressed as a teacher."], "answer": 0},{"unit": 4, "en": "Why did Sahar feel unhappy while Amal's mom was speaking?", "ar": "", "options": ["She wanted to go home.", "She thought doctors are more important than astronauts.", "She lost her book."], "answer": 1},{"unit": 4, "en": "What lesson did the teacher want the students to learn?", "ar": "", "options": ["Only doctors are important.", "Astronauts are the best job.", "All professions are valuable and help the community."], "answer": 2},{"unit": 4, "en": "The fire ___ is close to my house.", "ar": "", "options": ["station", "officer", "missing"], "answer": 0},{"unit": 4, "en": "My neighbor's rabbit is ___.", "ar": "", "options": ["station", "missing", "fire"], "answer": 1},{"unit": 4, "en": "🚑 — What is this?", "ar": "", "options": ["fire truck", "firefighter", "ambulance"], "answer": 2},{"unit": 4, "en": "🚒 — What is this?", "ar": "", "options": ["fire truck", "ambulance", "firefighter"], "answer": 0},{"unit": 4, "en": "🧑‍🚒 — What is this?", "ar": "", "options": ["ambulance", "firefighter", "fire truck"], "answer": 1},{"unit": 4, "en": "👮 — What is this?", "ar": "", "options": ["ambulance", "fire truck", "police officer"], "answer": 2},{"unit": 4, "en": "🔥 — What is this?", "ar": "", "options": ["fire", "ambulance", "fire truck"], "answer": 0},{"unit": 4, "en": "I met a doctor ___ works at the local hospital.", "ar": "", "options": ["which", "who"], "answer": 1},{"unit": 4, "en": "The book ___ is on the desk belongs to Amal.", "ar": "", "options": ["which", "who"], "answer": 0},{"unit": 4, "en": "Match and make a word: web + ___", "ar": "", "options": ["website", "webplane", "webman"], "answer": 0},{"unit": 4, "en": "Match and make a word: air + ___", "ar": "", "options": ["airphone", "airplane", "airsite"], "answer": 1},{"unit": 4, "en": "Match and make a word: business + ___", "ar": "", "options": ["businessfighter", "businessofficer", "businessman"], "answer": 2},{"unit": 4, "en": "Match and make a word: police + ___", "ar": "", "options": ["police officer", "police truck", "police site"], "answer": 0},{"unit": 4, "en": "Match and make a word: fire + ___", "ar": "", "options": ["firephone", "firefighter", "fireplane"], "answer": 1},{"unit": 4, "en": "Match and make a word: cell + ___", "ar": "", "options": ["cell truck", "cell man", "cell phone"], "answer": 2},{"unit": 4, "en": "Match and make a word: fire + ___", "ar": "", "options": ["fire truck", "fire site", "fire officer"], "answer": 0},{"unit":3,"en":"How long has Victor had his violin?","ar":"","options":["For three years","For ten years","For four years"],"answer":1},{"unit":4,"en":"How does Nouf's dad help the community?","ar":"","options":["He makes everything clean so people do not get sick.","He flies a rocket to space.","He teaches children at school."],"answer":0}];
const DICTIONARY=[{"unit": 0, "en": "Welcome", "ar": "أهلًا وسهلًا"}, {"unit": 0, "en": "Agree", "ar": "يوافق"}, {"unit": 0, "en": "At the moment", "ar": "في الوقت الحالي"}, {"unit": 0, "en": "Cookie", "ar": "بسكويتة"}, {"unit": 0, "en": "Gate", "ar": "بوابة"}, {"unit": 0, "en": "Glass", "ar": "زجاج"}, {"unit": 0, "en": "Go away", "ar": "يغادر"}, {"unit": 0, "en": "Helmet", "ar": "خوذة"}, {"unit": 0, "en": "If you want", "ar": "إذا كنت تريد"}, {"unit": 0, "en": "In a minute", "ar": "خلال دقيقة"}, {"unit": 0, "en": "Journalist", "ar": "صحفي"}, {"unit": 0, "en": "Last name", "ar": "اسم العائلة"}, {"unit": 0, "en": "No problem", "ar": "لا مشكلة"}, {"unit": 0, "en": "Storyboard", "ar": "لوحة القصة"}, {"unit": 0, "en": "Taxi", "ar": "سيارة أجرة"}, {"unit": 0, "en": "Tie", "ar": "ربطة عنق"}, {"unit": 1, "en": "Beetle", "ar": "خنفساء"}, {"unit": 1, "en": "Butterfly", "ar": "فراشة"}, {"unit": 1, "en": "Camel", "ar": "جمل"}, {"unit": 1, "en": "Creature", "ar": "مخلوق حي"}, {"unit": 1, "en": "Desert", "ar": "صحراء"}, {"unit": 1, "en": "Dinosaur", "ar": "ديناصور"}, {"unit": 1, "en": "Eagle", "ar": "صقر"}, {"unit": 1, "en": "Extinct", "ar": "منقرض"}, {"unit": 1, "en": "Fur", "ar": "فراء"}, {"unit": 1, "en": "Furry", "ar": "صوفي"}, {"unit": 1, "en": "Heavy", "ar": "ثقيل"}, {"unit": 1, "en": "Insect", "ar": "حشرة"}, {"unit": 1, "en": "Journey", "ar": "رحلة"}, {"unit": 1, "en": "Look after", "ar": "يرعى"}, {"unit": 1, "en": "Look like", "ar": "يبدو"}, {"unit": 1, "en": "Nest", "ar": "عش"}, {"unit": 1, "en": "Octopus", "ar": "أخطبوط"}, {"unit": 1, "en": "Pond", "ar": "بركة / بحيرة"}, {"unit": 1, "en": "Quiet", "ar": "هادئ"}, {"unit": 1, "en": "Scratch", "ar": "خدش"}, {"unit": 1, "en": "Swan", "ar": "بجعة"}, {"unit": 1, "en": "Tortoise", "ar": "سلحفاة"}, {"unit": 1, "en": "Touch", "ar": "يلمس"}, {"unit": 1, "en": "Wild", "ar": "بري"}, {"unit": 1, "en": "Wing", "ar": "جناح"}, {"unit": 2, "en": "Bandage", "ar": "ضمادة"}, {"unit": 2, "en": "Break", "ar": "يكسر"}, {"unit": 2, "en": "Bread", "ar": "خبز"}, {"unit": 2, "en": "Broken", "ar": "مكسور"}, {"unit": 2, "en": "Burn", "ar": "حرق"}, {"unit": 2, "en": "Cereal", "ar": "حبوب الفطور"}, {"unit": 2, "en": "Cut", "ar": "يقطع"}, {"unit": 2, "en": "Delicious", "ar": "لذيذ"}, {"unit": 2, "en": "Egg", "ar": "بيضة"}, {"unit": 2, "en": "Elbow", "ar": "مرفق"}, {"unit": 2, "en": "Fall over", "ar": "يسقط"}, {"unit": 2, "en": "Finger", "ar": "إصبع"}, {"unit": 2, "en": "Fork", "ar": "شوكة"}, {"unit": 2, "en": "Hand", "ar": "يد"}, {"unit": 2, "en": "Jam", "ar": "مربى"}, {"unit": 2, "en": "Knee", "ar": "ركبة"}, {"unit": 2, "en": "Knife", "ar": "سكين"}, {"unit": 2, "en": "Medicine", "ar": "علاج"}, {"unit": 2, "en": "Milk", "ar": "حليب"}, {"unit": 2, "en": "Olive", "ar": "زيتون"}, {"unit": 2, "en": "Pepper", "ar": "فلفل"}, {"unit": 2, "en": "Pharmacy", "ar": "صيدلية"}, {"unit": 2, "en": "Pizza", "ar": "بيتزا"}, {"unit": 2, "en": "Restaurant", "ar": "مطعم"}, {"unit": 2, "en": "Salt", "ar": "ملح"}, {"unit": 2, "en": "Soap", "ar": "صابون"}, {"unit": 2, "en": "Sore", "ar": "التهاب / مؤلم"}, {"unit": 2, "en": "Spoon", "ar": "ملعقة"}, {"unit": 2, "en": "Strawberry", "ar": "فراولة"}, {"unit": 2, "en": "Toe", "ar": "إصبع الرجل"}, {"unit": 2, "en": "x-ray", "ar": "أشعة إكس"}, {"unit": 3, "en": "Bored", "ar": "يشعر بالملل"}, {"unit": 3, "en": "Chess", "ar": "شطرنج"}, {"unit": 3, "en": "Classical", "ar": "كلاسيكي"}, {"unit": 3, "en": "Concert", "ar": "حفلة موسيقية"}, {"unit": 3, "en": "Drum", "ar": "طبل"}, {"unit": 3, "en": "Experiment", "ar": "تجربة"}, {"unit": 3, "en": "Festival", "ar": "مهرجان"}, {"unit": 3, "en": "Instrument", "ar": "آلة موسيقية"}, {"unit": 3, "en": "Invitation", "ar": "دعوة"}, {"unit": 3, "en": "Jazz", "ar": "موسيقى الجاز"}, {"unit": 3, "en": "Join", "ar": "ينضم"}, {"unit": 3, "en": "Magazine", "ar": "مجلة"}, {"unit": 3, "en": "Member", "ar": "عضو"}, {"unit": 3, "en": "Midday", "ar": "منتصف النهار"}, {"unit": 3, "en": "Midnight", "ar": "منتصف الليل"}, {"unit": 3, "en": "Online", "ar": "عبر الإنترنت"}, {"unit": 3, "en": "Oud", "ar": "آلة العود الموسيقية"}, {"unit": 3, "en": "Poetry", "ar": "شعر"}, {"unit": 3, "en": "Prize", "ar": "جائزة"}, {"unit": 3, "en": "Program", "ar": "برنامج"}, {"unit": 3, "en": "Puzzle", "ar": "أحجية"}, {"unit": 3, "en": "Pyramid", "ar": "هرم"}, {"unit": 3, "en": "Stamp", "ar": "طابع بريدي"}, {"unit": 3, "en": "Traditional", "ar": "تقليدي"}, {"unit": 3, "en": "Tune", "ar": "لحن موسيقي"}, {"unit": 3, "en": "Violin", "ar": "آلة الكمان الموسيقية"}, {"unit": 4, "en": "AI specialist", "ar": "أخصائي الذكاء الاصطناعي"}, {"unit": 4, "en": "Ambulance", "ar": "سيارة إسعاف"}, {"unit": 4, "en": "Artificial intelligence", "ar": "الذكاء الاصطناعي"}, {"unit": 4, "en": "Astronaut", "ar": "رائد فضاء"}, {"unit": 4, "en": "Business", "ar": "أعمال"}, {"unit": 4, "en": "Cybersecurity analyst", "ar": "محلل الأمن السيبراني"}, {"unit": 4, "en": "Design", "ar": "تصميم"}, {"unit": 4, "en": "Earth", "ar": "كوكب الأرض"}, {"unit": 4, "en": "Fire", "ar": "نار / حريق"}, {"unit": 4, "en": "Fire station", "ar": "محطة الإطفاء"}, {"unit": 4, "en": "Fire truck", "ar": "سيارة الإطفاء"}, {"unit": 4, "en": "Firefighter", "ar": "رجل الإطفاء"}, {"unit": 4, "en": "Missing", "ar": "مفقود"}, {"unit": 4, "en": "Planet", "ar": "كوكب"}, {"unit": 4, "en": "Police officer", "ar": "ضابط شرطة"}, {"unit": 4, "en": "Police station", "ar": "مركز الشرطة"}, {"unit": 4, "en": "Robotics engineer", "ar": "مهندس روبوتات"}, {"unit": 4, "en": "Rocket", "ar": "صاروخ"}, {"unit": 4, "en": "Satellite", "ar": "قمر صناعي"}, {"unit": 4, "en": "Space", "ar": "فضاء"}, {"unit": 4, "en": "Video message", "ar": "رسالة مرئية"}];
const DICT_UNITS={0:'الترحيب Welcome',1:'الوحدة 1: الكائنات الحية',2:'الوحدة 2: أسلوب الحياة',3:'الوحدة 3: الاهتمامات',4:'الوحدة 4: المهن'};
function compHubView(){
  app.innerHTML=`<p class="center"><b>الصف السادس — الفصل الدراسي الأول (Top Goal 3)</b></p>
  <h3>✍️ التعبير النموذجي</h3><div class="list">`+
  COMPOSITIONS.map(c=>`<div class="row" data-comp="${c.id}"><div class="ic">${c.emoji}</div>
   <div class="grow"><h3>${esc(c.titleAr)}</h3><p class="en">${esc(c.titleEn)}</p>
   <p>${esc(c.unitAr)} • ${esc(c.taskAr)}</p></div></div>`).join('')+`</div>
  <h3>✏️ تدريب الكتابة</h3><p class="center">اكتب بنفسك ثم قارن مع النموذج وراجع بقائمة التحقق</p><div class="list">`+
  WRITING.map(t=>{const c=COMPOSITIONS.find(x=>x.id===t.compId);
   return `<div class="row" data-write="${t.compId}"><div class="ic">${c.emoji}</div>
   <div class="grow"><h3>اكتب: ${esc(c.titleAr)}</h3><p>${esc(c.unitAr)}</p></div></div>`;}).join('')+`</div>
  <h3>🔁 مراجعة تفاعلية</h3><div class="list">
   <div class="row" data-rev="0"><div class="ic">🎯</div><div class="grow">
    <h3>مراجعة الفصل كاملًا</h3><p>${REVISION.length} سؤالًا مع التصحيح الفوري</p></div></div>`+
  [1,2,3,4].map(u=>`<div class="row" data-rev="${u}"><div class="ic">📝</div><div class="grow">
    <h3>${DICT_UNITS[u]}</h3><p>${REVISION.filter(q=>q.unit===u).length} سؤالًا</p></div></div>`).join('')+`</div>
  <div class="list"><div class="row" id="c-dict"><div class="ic">📚</div><div class="grow">
   <h3>قاموس الصف السادس</h3><p>${DICTIONARY.length} كلمة بالوحدات مع المعنى والنطق والبحث</p></div></div>
   <div class="row" id="c-dictquiz"><div class="ic">🧠</div><div class="grow">
   <h3>اختبار كلمات القاموس</h3><p>تعلّم كلمات القاموس الـ${DICTIONARY.length} بأسئلة مخلوطة: معنى واستماع وحرف ناقص</p></div></div></div>`;
  app.querySelectorAll('[data-comp]').forEach(el=>el.onclick=()=>{
    const c=COMPOSITIONS.find(x=>x.id===el.dataset.comp);
    go(()=>compositionView(c),'✍️ '+c.titleAr);});
  app.querySelectorAll('[data-rev]').forEach(el=>el.onclick=()=>{
    const u=+el.dataset.rev;
    go(()=>revisionView(u),'🔁 '+(u===0?'مراجعة الفصل كاملًا':'مراجعة '+DICT_UNITS[u]));});
  app.querySelectorAll('[data-write]').forEach(el=>el.onclick=()=>{
    const t=WRITING.find(x=>x.compId===el.dataset.write);
    const c=COMPOSITIONS.find(x=>x.id===t.compId);
    go(()=>writingView(t),'✏️ اكتب: '+c.titleAr);});
  $('#c-dict').onclick=()=>go(dictionaryView,'📚 قاموس الصف السادس');
  $('#c-dictquiz').onclick=()=>go(dictQuizView,'🧠 اختبار كلمات القاموس');
}
function compositionView(c){
  let showAr=true;
  function draw(){
    app.innerHTML=`<div class="center"><div class="big-emoji">${c.emoji}</div>
     <h2 class="en center">${esc(c.titleEn)}</h2>
     <p>${esc(c.unitAr)} • ${esc(c.taskAr)}<br>اضغط أي جملة لسماعها 🔊</p></div>
     <button class="btn" id="read-all">🔊 اقرأ لي التعبير</button>
     <button class="btn ghost" id="toggle-ar">${showAr?'إخفاء الترجمة':'إظهار الترجمة العربية'}</button>
     ${c.sentences.map((x,i)=>`<div class="sentence" data-i="${i}">
       <div class="en">${esc(x.en)}</div>${showAr?`<div class="ar">${esc(x.ar)}</div>`:''}</div>`).join('')}
     <p class="center">💡 اقرأ التعبير بصوت عالٍ، ثم حاول كتابته من ذاكرتك.</p>`;
    $('#read-all').onclick=()=>speakAll(c.sentences);
    $('#toggle-ar').onclick=()=>{showAr=!showAr;draw();};
    app.querySelectorAll('.sentence').forEach(el=>el.onclick=()=>speak(c.sentences[el.dataset.i].en));
  }
  draw();
}

const WRITING=[
 {compId:'g6t1u1',promptAr:'اكتب وصفًا لبيئة حيوان تختاره: أين يعيش؟ كيف الجو هناك؟ ما الذي يساعده على العيش؟',promptEn:"Write a description of an animal's environment.",checklist:['ذكرت اسم الحيوان ومكان عيشه','وصفت الجو أو الطبيعة هناك','ذكرت ما يساعد الحيوان على العيش','بدأت كل جملة بحرف كبير وأنهيتها بنقطة']},
 {compId:'g6t1u2',promptAr:'اكتب عن طعامك المفضل أو تجربة طعام: متى جرّبته؟ كيف كان طعمه؟ هل تريد تجربته مرة أخرى؟',promptEn:'Write about your favorite food or a food experience.',checklist:['ذكرت اسم الطعام','قلت متى أو أين جرّبته','وصفت طعمه وشعورك','بدأت كل جملة بحرف كبير وأنهيتها بنقطة']},
 {compId:'g6t1u3',promptAr:'اكتب بريدًا لصديق عن اهتماماتك: ماذا كنت تحب من قبل؟ وماذا تحب الآن؟ ومتى بدأت؟',promptEn:'Write an e-mail about your changing interests.',checklist:['بدأت بالتحية','ذكرت اهتمامك القديم والجديد','قلت متى بدأت الاهتمام الجديد','ختمت بسؤال أو توقيع']},
 {compId:'g6t1u4',promptAr:'اكتب حكاية قصيرة عن رسالة غريبة وصلتك: ماذا طلبت منك؟ ماذا فعلت؟ وكيف شعرت؟',promptEn:'Write an anecdote about an unusual message.',checklist:['قلت متى وصلتك الرسالة','ذكرت ما طلبته منك','ذكرت ما فعلته','ذكرت شعورك في النهاية']}
];
function writingView(t){
  const c=COMPOSITIONS.find(x=>x.id===t.compId);
  app.innerHTML=`<div class="center"><div class="big-emoji">${c.emoji}</div>
   <h2>${esc(c.titleAr)}</h2><p>${esc(t.promptAr)}</p>
   <p class="en" id="w-prompt">${esc(t.promptEn)} 🔊</p></div>
   <textarea id="w-text" rows="6" dir="ltr" style="text-align:left" placeholder="Write here ✍️"></textarea>
   <p class="center"><b id="w-count">عدد الكلمات: 0</b></p>
   <button class="btn purple-btn" id="w-model-btn">👀 قارن مع النموذج</button>
   <div id="w-model" style="display:none">
     <h3>النموذج للمقارنة:</h3>
     ${c.sentences.map((x,i)=>`<div class="sentence" data-i="${i}"><div class="en">${esc(x.en)}</div><div class="ar">${esc(x.ar)}</div></div>`).join('')}
     <h3>✅ راجع كتابتك بنفسك:</h3>
     ${t.checklist.map((x,i)=>`<label style="display:block;padding:10px;font-size:17px"><input type="checkbox" class="w-check"> ${esc(x)}</label>`).join('')}
     <p class="center" id="w-done" style="display:none"><b>🏆 رائع! أكملت كل نقاط المراجعة</b></p>
   </div>`;
  $('#w-prompt').onclick=()=>speak(t.promptEn);
  $('#w-text').oninput=e=>{
    const n=e.target.value.trim().split(/\s+/).filter(Boolean).length;
    $('#w-count').textContent='عدد الكلمات: '+n+(n>0&&n<20?' — حاول الوصول إلى 20 كلمة على الأقل 💪':n>=20?' — أحسنت! 🎉':'');
  };
  $('#w-model-btn').onclick=()=>{
    const m=$('#w-model');const show=m.style.display==='none';
    m.style.display=show?'block':'none';
    $('#w-model-btn').textContent=show?'🙈 إخفاء النموذج':'👀 قارن مع النموذج';
  };
  app.querySelectorAll('.sentence').forEach(el=>el.onclick=()=>speak(c.sentences[el.dataset.i].en));
  app.querySelectorAll('.w-check').forEach(cb=>cb.onchange=()=>{
    $('#w-done').style.display=[...app.querySelectorAll('.w-check')].every(x=>x.checked)?'block':'none';
  });
}
function revisionView(unit){
  const qs=shuffle(REVISION.filter(q=>unit===0||q.unit===unit)).map(q=>({...q,ar:''}));
  quizView(qs,()=>{},'انتهت المراجعة! 🎓');
}
function dictionaryView(){
  let unit=-1;
  app.innerHTML=`<p class="center">اضغط أي كلمة لسماع نطقها 🔊</p>
   <button class="btn purple-btn" id="dict-quiz">🧠 اختبار كلمات القاموس — أسئلة على الكلمات الـ${DICTIONARY.length}</button>
   <input type="text" id="dict-q" placeholder="🔎 ابحث بالإنجليزية أو العربية" style="direction:rtl;text-transform:none">
   <div class="chips">${[[-1,'الكل'],[0,'الترحيب'],[1,'1'],[2,'2'],[3,'3'],[4,'4']].map(([u,l])=>
     `<button class="chip ${u===-1?'sel':''}" data-u="${u}">${l}</button>`).join('')}</div>
   <div id="dict-list"></div>`;
  function draw(){
    const q=$('#dict-q').value.trim().toLowerCase();
    const shown=DICTIONARY.filter(e=>(unit===-1||e.unit===unit)&&
      (!q||e.en.toLowerCase().includes(q)||e.ar.includes(q)));
    let html='',last=-99;
    shown.forEach(e=>{
      if(e.unit!==last){last=e.unit;html+=`<h3>${DICT_UNITS[e.unit]}</h3>`;}
      html+=`<div class="row" data-en="${esc(e.en)}"><div class="grow">
        <h3 class="en">${esc(e.en)}</h3></div><span>${esc(e.ar)}</span><span>🔊</span></div>`;
    });
    $('#dict-list').innerHTML=html?`<div class="list">${html}</div>`:'<p class="center">لا توجد كلمة مطابقة 🔎</p>';
    app.querySelectorAll('[data-en]').forEach(el=>el.onclick=()=>speak(el.dataset.en));
  }
  $('#dict-quiz').onclick=()=>go(dictQuizView,'🧠 اختبار كلمات القاموس');
  $('#dict-q').oninput=draw;
  app.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{
    unit=+c.dataset.u;
    app.querySelectorAll('.chip').forEach(x=>x.classList.toggle('sel',x===c));draw();});
  draw();
}


// ---------- اختبار كلمات القاموس (نفس كلمات DICTIONARY الـ119) ----------
function buildDictQuiz(unit){
  const pool=DICTIONARY.filter(e=>unit===-1||e.unit===unit);
  const entries=shuffle(pool).slice(0,Math.min(20,pool.length));
  const types=[];while(types.length<entries.length)types.push(...shuffle(['en2ar','ar2en','listen','spelling']));
  return entries.map((e,i)=>{
    let type=types[i];
    if(type==='spelling'&&!/^[A-Za-z]{4,}$/.test(e.en))type=i%2===0?'en2ar':'ar2en';
    if(type==='spelling'){
      const pos=1+Math.floor(Math.random()*(e.en.length-2));
      const correct=e.en[pos].toLowerCase();
      const masked=e.en.slice(0,pos)+'_'+e.en.slice(pos+1);
      const wrong=shuffle('abcdefghijklmnopqrstuvwxyz'.split('').filter(c=>c!==correct)).slice(0,3);
      const options=shuffle([...wrong,correct]);
      return {entry:e,type,prompt:masked,options,answer:options.indexOf(correct)};
    }
    const toAr=type==='en2ar',correct=toAr?e.ar:e.en;
    const same=DICTIONARY.filter(x=>x.unit===e.unit&&x!==e);
    const others=DICTIONARY.filter(x=>x.unit!==e.unit);
    const seen=new Set([correct.toLowerCase()]),distractors=[];
    for(const x of [...shuffle(same),...shuffle(others)]){
      const v=toAr?x.ar:x.en;
      if(seen.has(v.toLowerCase()))continue;
      seen.add(v.toLowerCase());distractors.push(v);
      if(distractors.length===3)break;
    }
    const options=shuffle([...distractors,correct]);
    const prompt=type==='en2ar'?e.en:type==='ar2en'?e.ar:'';
    return {entry:e,type,prompt,options,answer:options.indexOf(correct)};
  });
}
function dictQuizView(){
  function chooser(){
    const choices=[-1,0,1,2,3,4];
    app.innerHTML=`<p class="intro">اختر وحدة أو كل الوحدات، وفي كل مرة 20 سؤالًا مخلوطًا بلا تكرار: معنى الكلمة، والكلمة من معناها، واستماع، وحرف ناقص. باللعب مرات تتعلم الكلمات الـ${DICTIONARY.length} كلها 🌟</p>
     <div class="list">${choices.map(u=>{
       const n=u===-1?DICTIONARY.length:DICTIONARY.filter(e=>e.unit===u).length;
       return `<div class="row" data-u="${u}"><div class="ic">${u===-1?'🧠':'📖'}</div><div class="grow">
        <h3>${u===-1?'🌟 كل الوحدات':esc(DICT_UNITS[u])}</h3>
        <p>${n} كلمة • ${Math.min(20,n)} سؤالًا في الجلسة</p></div></div>`;}).join('')}</div>`;
    app.querySelectorAll('[data-u]').forEach(el=>el.onclick=()=>play(+el.dataset.u));
  }
  function play(unit){
    const qs=buildDictQuiz(unit);let i=0,score=0;const mistakes=[];
    function step(){
      if(i>=qs.length){
        app.innerHTML=`<div class="q center"><div class="big-emoji">🎉</div>
         <h2>${score===qs.length?'ممتاز! علامة كاملة 🏆':score>=qs.length*0.6?'أحسنت يا بطل! 💪':'حاول مرة أخرى وستتحسن 🌱'}</h2>
         <p style="font-size:22px">نتيجتك: <b>${score} من ${qs.length}</b> ⭐</p>
         ${mistakes.length?'<h3>🔎 مراجعة الأخطاء</h3>'+mistakes.map(m=>
           `<div class="mistake"><span class="en" data-say="${esc(m.entry.en)}"><b>${esc(m.entry.en)}</b> 🔊</span> = ${esc(m.entry.ar)}<br>إجابتك: ${esc(m.chosen)} • الصحيحة: <b>${esc(m.correct)}</b></div>`).join(''):''}
         <button class="btn purple-btn" id="again">🔁 العب مرة أخرى (أسئلة جديدة)</button>
         <button class="btn ghost" id="units">📚 اختر وحدة أخرى</button></div>`;
        app.querySelectorAll('[data-say]').forEach(el=>el.onclick=()=>speak(el.dataset.say));
        $('#again').onclick=()=>play(unit);
        $('#units').onclick=chooser;
        return;
      }
      const q=qs[i];
      const instr={en2ar:'ما معنى هذه الكلمة؟',ar2en:'ما الكلمة الإنجليزية لهذا المعنى؟',
        listen:'🎧 اسمع واختر الكلمة التي سمعتها',spelling:'ما الحرف الناقص في الكلمة؟'}[q.type];
      const promptHtml=q.type==='listen'
        ?`<button class="btn teal-btn" id="listen">🔊 اسمع الكلمة</button>`
        :q.type==='ar2en'
        ?`<div class="center" style="font-size:28px;font-weight:900">${esc(q.prompt)}</div>`
        :`<div class="en center" id="prompt-en" style="font-size:32px;font-weight:900;text-align:center">${esc(q.prompt)}</div>`;
      app.innerHTML=`<div class="meta"><span>السؤال ${i+1} من ${qs.length}</span><span>⭐ ${score}</span></div>
       <div class="progress"><div style="width:${i/qs.length*100}%"></div></div>
       <div class="q"><div class="qt center">${instr}</div>${promptHtml}
       <div id="opts">${q.options.map((o,idx)=>
         `<button class="opt" data-i="${idx}" ${q.type!=='en2ar'?'dir="ltr"':''}>${esc(o)}</button>`).join('')}</div>
       <div class="feedback" id="fb"></div><div id="reveal"></div></div>`;
      if(q.type==='listen'){$('#listen').onclick=()=>speak(q.entry.en);speak(q.entry.en);}
      if(q.type==='en2ar')$('#prompt-en').onclick=()=>speak(q.entry.en);
      app.querySelectorAll('.opt').forEach(btn=>btn.onclick=()=>{
        const oi=+btn.dataset.i,ok=oi===q.answer;
        app.querySelectorAll('.opt').forEach(b=>b.disabled=true);
        app.querySelectorAll('.opt').forEach((b,idx)=>{if(idx===q.answer)b.classList.add('good');});
        if(ok){score++;$('#fb').textContent='🎉 إجابة صحيحة!';}
        else{btn.classList.add('bad');
          $('#fb').textContent='الإجابة الصحيحة: '+q.options[q.answer];
          mistakes.push({entry:q.entry,chosen:q.options[oi],correct:q.options[q.answer]});}
        $('#reveal').innerHTML=`<p class="center" style="font-size:19px">
          <span class="en" id="reveal-en"><b>${esc(q.entry.en)}</b></span> = ${esc(q.entry.ar)} 🔊</p>
          <button class="btn" id="next">${i+1>=qs.length?'🏁 النتيجة':'السؤال التالي ⬅️'}</button>`;
        $('#reveal-en').onclick=()=>speak(q.entry.en);
        $('#next').onclick=()=>{stopSpeech();i++;step();};
      });
    }
    step();
  }
  chooser();
}

// ---------- تواصل معنا (نفس صندوق Firestore في أندرويد) ----------
function feedbackView(){
  const types=['مشكلة نطق','درس','لعبة','اقتراح','ملاحظة'];
  app.innerHTML=`<div class="teacher">
   <p><b>👨‍👩‍👧 أهلًا بكم أيها الأهل</b></p>
   <p>ملاحظة أو اقتراح؟ يسعدنا سماعكم. لا نطلب أي بيانات شخصية، والاسم اختياري.</p>
   <p><b>نوع الرسالة</b></p>
   <div class="chips">${types.map((t,i)=>`<button class="chip ${i===0?'sel':''}" data-t="${t}">${t}</button>`).join('')}</div>
   <p><b>الاسم (اختياري)</b></p>
   <input type="text" id="fb-name" maxlength="60" style="direction:rtl;text-transform:none">
   <p><b>الموضوع (اختياري)</b></p>
   <input type="text" id="fb-subject" maxlength="80" style="direction:rtl;text-transform:none">
   <p><b>رسالتك</b></p>
   <textarea id="fb-msg" maxlength="2000" rows="5"></textarea>
   <button class="btn" id="fb-send">إرسال 💌</button>
   <div class="feedback" id="fb-st"></div></div>`;
  let type=types[0];
  app.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{
    type=c.dataset.t;
    app.querySelectorAll('.chip').forEach(x=>x.classList.toggle('sel',x===c));});
  $('#fb-send').onclick=async()=>{
    const msg=$('#fb-msg').value.trim(),st=m=>{$('#fb-st').textContent=m;};
    if(!msg)return st('اكتب رسالتك أولًا');
    const last=+localStorage.getItem('ek_fb_last')||0;
    if(Date.now()-last<30000)return st('انتظر قليلًا قبل إرسال رسالة أخرى');
    $('#fb-send').disabled=true;st('جارٍ الإرسال…');
    const id=Date.now().toString(36)+Math.random().toString(36).slice(2,10);
    const f=v=>({stringValue:v});
    const body={fields:{app:f('إنجليزي للأطفال'),appVersion:f('web'),name:f($('#fb-name').value.trim()),
      type:f(type),subject:f($('#fb-subject').value.trim()),message:f(msg),id:f(id),
      ts:{integerValue:String(Date.now())}}};
    try{
      const url=`https://firestore.googleapis.com/v1/projects/${DATA.firebase.project}/databases/(default)/documents/users/public_config/feedback?documentId=english-kids_${id}&key=${DATA.firebase.apiKey}`;
      const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      if(!res.ok&&res.status!==409)throw new Error(res.status);
      localStorage.setItem('ek_fb_last',String(Date.now()));
      $('#fb-msg').value='';st('وصلت رسالتك، شكرًا لكم 💌');
    }catch(e){st('تعذّر الإرسال، تأكد من الإنترنت وحاول مجددًا');}
    $('#fb-send').disabled=false;
  };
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
function pushSoon(){if(!familyCode())return;clearTimeout(pushTimer);pushTimer=_nativeSetTimeout(()=>syncNow(),1500);}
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
