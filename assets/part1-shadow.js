'use strict';
// Dynamic annotation for a learner-specific revised sample. Text-derived guidance,
// not an acoustic transcription of browser TTS.
const P1_SHADOW_WEAK={
 a:['eɪ','ə'],an:['æn','ən'],the:['ðiː','ðə'],to:['tuː','tə'],of:['ɒv','əv'],and:['ænd','ən'],for:['fɔː','fə'],can:['kæn','kən'],was:['wɒz','wəz'],were:['wɜː','wə'],at:['æt','ət'],but:['bʌt','bət'],from:['frɒm','frəm'],as:['æz','əz'],than:['ðæn','ðən'],some:['sʌm','səm'],or:['ɔː','ə']
};
const P1_SHADOW_FUNCTION=new Set("i you he she it we they me him her us them a an the to of for and or but at in on with is am are was were do does did can could will would should have has had my your his their our that this these those as if because so from than some not".split(' '));
const P1_SILENT={know:[0],knows:[0],known:[0],knee:[0],knock:[0],write:[0],writes:[0],wrote:[0],wrong:[0],listen:[3],listens:[3],listened:[3],doubt:[3],debt:[2],climb:[4],climbed:[4],lamb:[3],thumb:[4],honest:[0],hour:[0],half:[2],walk:[2],talk:[2],answer:[3]};
const p1IpaCache=new Map();
let p1Phonemizer=null;
const p1Norm=s=>s.toLowerCase().replace(/’/g,"'");
const p1Phones=s=>String(s||'').replace(/[\/ˈˌ\s]/g,'').replace(/ɹ/g,'r');
const p1Vowel=/^[iɪeɛæɑɒɔʊuʌɜəɐ]/u;
const p1Consonant=/(?:tʃ|dʒ|[bdɡgptkfvszmnlŋθðʃʒrh])$/u;
const p1WordRegex=/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu;
function p1SampleSentences(text){
 if(typeof Intl.Segmenter==='function')return [...new Intl.Segmenter('en-GB',{granularity:'sentence'}).segment(text)].map(x=>x.segment.trim()).filter(Boolean);
 return (text.match(/[^.!?]+[.!?]*/g)||[text]).map(x=>x.trim()).filter(Boolean);
}
function p1SplitThoughts(sentence,ai){
 const words=s=>[...s.matchAll(p1WordRegex)].map(x=>p1Norm(x[0])).join(' ');
 const ag=Array.isArray(ai?.shadow)?ai.shadow.filter(g=>g&&typeof g.text==='string'&&g.text.trim()):[];
 const target=words(sentence), parts=[];let acc='';
 // Use AI groups only if they exactly cover this sentence, in order.
 for(const g of ag){const gw=words(g.text);if(!gw)continue;if(!parts.length&&!target.startsWith(gw))continue;
  const next=(acc+' '+gw).trim();if(!target.startsWith(next)){parts.length=0;acc='';continue;}parts.push(g);acc=next;if(acc===target)return parts.map(x=>({text:x.text.trim(),marked:x.marked||'',note:x.intonation||'',ai:true}));}
 const segments=sentence.split(/(?<=[,;:])\s+|\s+(?=(?:because|although|whereas|but|which|so that|even though|on the other hand|and then)\b)/i).filter(Boolean);
 return segments.map(x=>({text:x.trim(),marked:'',note:'',ai:false}));
}
function p1MakeThoughts(sentence,ai){
 const source=p1SplitThoughts(sentence,ai);
 return source.map((g,i)=>{
  const words=[...g.text.matchAll(p1WordRegex)].map(x=>({text:x[0],key:p1Norm(x[0]),index:x.index,ipa:IPA[p1Norm(x[0])]||'',weak:false,marks:[],silent:P1_SILENT[p1Norm(x[0])]||[]}));
  const marked=g.marked?([...g.marked.matchAll(p1WordRegex)].map(x=>x[0])):[];
  const focus=words.map((w,j)=>!P1_SHADOW_FUNCTION.has(w.key)?j:-1).filter(j=>j>=0);
  const nucleus=focus.at(-1)??words.length-1;
  words.forEach((w,j)=>{w.stress=g.ai&&marked.length===words.length?marked[j].length>1&&marked[j]===marked[j].toUpperCase():j===nucleus||(focus.length>3&&j===focus[0]);});
  const final=i===source.length-1;
  const toneIn=g.note.match(/↘↗|↗↘|↗|↘|→/);
  const yesNo=/^(?:is|are|was|were|do|does|did|can|could|would|will|have|has|had|should)\b/i.test(sentence);
  const tone=toneIn?.[0]||(final?(/\?$/.test(sentence)&&yesNo?'↗':'↘'):'→');
  const reason=g.note||(final?(/\?$/.test(sentence)?'Câu hỏi: chọn hướng giọng theo ý định.':'Chốt ý; có thể hạ giọng tự nhiên.'):/[,;]$/.test(g.text)?'Ý còn tiếp diễn hoặc đang liệt kê.':'Ý chưa kết thúc; nối sang cụm kế tiếp.');
  return {...g,words,tone,reason,reset:i>0&&/^(?:but|although|whereas|and then|on the other hand|in fact|however)\b/i.test(g.text)};
 });
}
async function p1LoadIpa(words){
 const unknown=[...new Set(words.filter(w=>!w.ipa).map(w=>w.key))];
 if(!unknown.length)return;
 try{
  if(!p1Phonemizer)p1Phonemizer=import('https://cdn.jsdelivr.net/npm/phonemizer@1.2.1').then(x=>x.phonemize);
  const phonemize=await p1Phonemizer;
  for(const key of unknown){
   if(!p1IpaCache.has(key)){try{const result=await phonemize(key,'en-gb');const ipa=Array.isArray(result)?result.join(' '):'';if(ipa.trim())p1IpaCache.set(key,'/'+ipa.trim().replace(/ɹ/g,'r')+'/');}catch{}}
  }
  for(const w of words)if(!w.ipa&&p1IpaCache.has(w.key))w.ipa=p1IpaCache.get(w.key);
 }catch{p1Phonemizer=null;}
}
function p1ConnectedEvents(thought){
 const events=[];const ws=thought.words;
 const add=(i,title,mark,change,note,link=false)=>{events.push({i,title,mark,change,note,link});if(!ws[i].marks.includes(mark))ws[i].marks.push(mark);};
 ws.forEach(w=>{w.marks=[];w.weak=false;w.display=P1_SHADOW_WEAK[w.key]?'/'+P1_SHADOW_WEAK[w.key][0]+'/':w.ipa;});
 for(let i=0;i<ws.length;i++){
  const w=ws[i],n=ws[i+1],pair=P1_SHADOW_WEAK[w.key],next=p1Phones(n?.ipa);
  // Avoid weak forms on phrase-final or emphatic words. These are possible targets, not observed speech.
  if(pair&&n&&!w.stress){let reduced=pair[1];if(w.key==='the'&&p1Vowel.test(next))reduced='ði';if(w.key==='to'&&p1Vowel.test(next))reduced='tu';w.weak=true;w.display='/'+reduced+'/';add(i,w.text,'/ə/','/'+pair[0]+'/ → /'+reduced+'/','Dạng yếu khi không mang trọng tâm; không bắt buộc nếu muốn nhấn mạnh.');}
 }
 for(let i=0;i<ws.length-1;i++){
  const w=ws[i],n=ws[i+1];
  const left=p1Phones(w.display||w.ipa),right=p1Phones(n.display||n.ipa);
  const last=left.match(p1Consonant)?.[0],first=right.match(p1Vowel)?.[0];
  if(last&&first)add(i,w.text+' + '+n.text,'‿','/'+last+'/ + /'+first+'/ → ['+last+'‿'+first+']','Nối phụ âm cuối với nguyên âm đầu, không chèn nguyên âm.',true);
  else if(first&&/[rR](?:e)?$/.test(w.text)&&/[ɑɒɔəɜɪʊuæʌeː]$/.test(left))add(i,w.text+' + '+n.text,'‿r','/'+left+'/ + /'+first+'/ → ['+left+'r‿'+first+']','Linking /r/ có thể xuất hiện trước nguyên âm trong giọng Anh–Anh.',true);
  if(last&&right.startsWith('j')&&['t','d','s','z'].includes(last)){const changed={t:'tʃ',d:'dʒ',s:'ʃ',z:'ʒ'}[last];add(i,w.text+' + '+n.text,'≈','/'+last+'/ + /j/ → ['+changed+']','Đồng hoá có thể xảy ra khi nói liền; không bắt buộc.');}
  if(last&&/[ptk]/.test(last)&&/^[ptkbdɡg]/.test(right))add(i,w.text+' + '+n.text,'['+last+'̚]','/'+last+'/ → ['+last+'̚] trước phụ âm tiếp theo','Âm tắc cuối có thể không bật rõ; vẫn giữ cấu âm.');
  if(last&&/[td]/.test(last)&&/[bdɡgptkfvszmnlŋθðʃʒ][td]$/.test(left)&&/^[bdɡgptkfvszmnlŋθðʃʒ]/.test(right))add(i,w.text+' + '+n.text,'('+last+'?)','/'+last+'/ → ∅ (có thể)','Lược âm trong cụm phụ âm khi nói nhanh. Không ép lược nếu ảnh hưởng độ rõ.');
 }
 return events;
}
function renderP1ShadowBoard(root,revised,ai){
 const sentences=p1SampleSentences(revised),wrap=el('section','p1-shadow-board'),list=el('div','p1-shadow-transcript'),panel=el('div','p1-shadow-active');
 wrap.append(el('h3','','Pronunciation & intonation'),el('p','small','Bấm vào câu để mở phân tích IPA Anh–Anh và nghe mẫu.'),list,panel);root.append(wrap);
 let selected=-1,marked=true,connectedVisible=true,rate=.8,revision=0,playEpoch=0;
 const rows=sentences.map((sentence,i)=>{const b=btn(sentence,()=>{},'p1-shadow-sentence');b.onclick=()=>selected===i?close():open(i,true);b.setAttribute('aria-expanded','false');list.append(b);return b;});
 function close(){playEpoch++;speechSynthesisSafeCancel();revision++;selected=-1;panel.replaceChildren();rows.forEach(b=>{b.classList.remove('active');b.setAttribute('aria-expanded','false');});}
 function open(i,autoplay=false){
  playEpoch++;speechSynthesisSafeCancel();const tag=++revision;selected=i;rows.forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-expanded',String(j===i));});
  panel.replaceChildren();const sentence=sentences[i],thoughts=p1MakeThoughts(sentence,ai);
  const controls=el('div','row p1-shadow-controls'),speed=el('div','row p1-shadow-speed');
  const play=btn('▶ Nghe câu',()=>playText(sentence)),restart=btn('↺ Nghe lại',()=>playText(sentence));const prev=btn('‹ Câu trước',()=>open(i-1,true)),next=btn('Câu tiếp ›',()=>open(i+1,true));prev.disabled=i===0;next.disabled=i===sentences.length-1;
  [.65,.8,1].forEach(v=>{const b=btn(v+'×',()=>{rate=v;[...speed.children].forEach(x=>x.classList.toggle('active',x===b));});b.classList.toggle('active',v===rate);speed.append(b);});controls.append(play,speed,restart,prev,next);panel.append(controls);
  const grid=el('div','p1-shadow-grid'),left=el('div','p1-shadow-annotate'),right=el('section','p1-shadow-connected');
  const head=el('div','row p1-shadow-header'),title=el('strong','','Pronunciation & intonation'),toggle=btn(marked?'Ẩn ký hiệu':'Hiện ký hiệu',()=>{marked=!marked;board.classList.toggle('marks-hidden',!marked);toggle.textContent=marked?'Ẩn ký hiệu':'Hiện ký hiệu';});
  head.append(title,toggle);const board=el('div','p1-shadow-words');board.classList.toggle('marks-hidden',!marked);left.append(head,board);
  const connectedHead=el('div','row p1-shadow-header'),show=btn(connectedVisible?'Ẩn':'Hiện',()=>{connectedVisible=!connectedVisible;events.hidden=!connectedVisible;grid.classList.toggle('connected-hidden',!connectedVisible);show.textContent=connectedVisible?'Ẩn':'Hiện';});
  const events=el('div','p1-shadow-events');events.hidden=!connectedVisible;grid.classList.toggle('connected-hidden',!connectedVisible);connectedHead.append(el('strong','','Connected speech'),show);right.append(connectedHead,events);grid.append(left,right);panel.append(grid);
  const legend=el('div','p1-shadow-legend','↑ Trọng âm gợi ý · ‿ Nối âm · /ə/ Dạng yếu · ≈ Đồng hoá · [t̚] Âm không bật · (t?) Có thể lược · × Chữ câm · // Cụm ý');
  const notice=el('p','small','IPA và ký hiệu là hướng dẫn luyện đọc Anh–Anh. Ngữ điệu là gợi ý theo ngữ cảnh, không phải cao độ đo từ audio trình duyệt.');left.append(legend,notice);
  function playText(text,scope=null){const epoch=++playEpoch;const scopeIndex=scope?[...board.children].indexOf(scope):-1;const getTerms=()=>[...(scopeIndex>=0?board.children[scopeIndex]||board:board).querySelectorAll('.p1-shadow-term')];const wordOffsets=[...text.matchAll(p1WordRegex)].map(x=>x.index);const clear=()=>board.querySelectorAll('.current').forEach(x=>x.classList.remove('current'));const mark=index=>{if(epoch!==playEpoch)return;clear();getTerms()[index]?.classList.add('current');};speak(text,rate,{start:()=>{if(getTerms().length===1)mark(0);},boundary:e=>{if(e.name&&e.name!=='word')return;const index=wordOffsets.findLastIndex(x=>x<=e.charIndex);if(index>=0)mark(index);},end:()=>{if(epoch===playEpoch)clear();}});}
  function draw(){
   if(tag!==revision)return;board.replaceChildren();events.replaceChildren();
   for(const thought of thoughts){
    const found=p1ConnectedEvents(thought),group=el('div','p1-shadow-thought'),caption=el('div','p1-shadow-caption');caption.append(el('strong','p1-shadow-tone',thought.tone),el('span','',thought.reason));if(thought.reset)caption.append(el('span','p1-shadow-reset','↥ Reset gợi ý'));caption.append(btn('▶ Nghe cụm',()=>playText(thought.text,group)));group.append(caption);
    for(const [index,w] of thought.words.entries()){
     const term=el('button','p1-shadow-term'+(w.stress?' stress':''));term.type='button';term.title='Nghe riêng từ '+w.text;term.setAttribute('aria-label','Nghe từ '+w.text);
     const top=el('span','p1-shadow-top',w.stress?'↑':''),label=el('span','p1-shadow-word');
     for(const [k,ch] of [...w.text].entries())label.append(el('span',w.silent.includes(k)?'p1-silent':'',ch));
     const ipa=el('span','p1-shadow-ipa',w.display||w.ipa||'—');const marks=el('span','p1-shadow-marks',w.marks.join(' '));
     term.append(top,label,ipa,marks);term.onclick=()=>{const epoch=++playEpoch;board.querySelectorAll('.current').forEach(x=>x.classList.remove('current'));speak(w.text,rate,{start:()=>{if(epoch===playEpoch)term.classList.add('current');},end:()=>term.classList.remove('current')});};group.append(term);
    }
    group.append(el('span','p1-shadow-boundary','// '+thought.tone));board.append(group);
    for(const ev of found){const card=el('div','p1-shadow-event');card.append(el('strong','',ev.mark+' '+ev.title),el('div','p1-shadow-change',ev.change),el('p','small',ev.note));events.append(card);}
   }
   if(!events.children.length)events.append(el('p','small','Tập trung độ rõ nguyên âm, âm cuối và nhịp cụm ý.'));
   if(thoughts.some(g=>g.words.some(w=>!w.ipa)))notice.textContent='Một số IPA đang tải hoặc chưa có dữ liệu. Ký hiệu là gợi ý, không phải phân tích cao độ đo từ audio.';
   else notice.textContent='IPA Anh–Anh tham khảo (từ điển cục bộ và eSpeak NG); dạng yếu, nối âm và ngữ điệu là mục tiêu luyện, không phải kết quả đo từ giọng đọc.';
  }
  draw();p1LoadIpa(thoughts.flatMap(g=>g.words)).then(draw);
  if(autoplay)playText(sentence);
 }
 // Panels open on demand, as in Listening and Speaking Part 2.
}
