'use strict';
const q=s=>document.getElementById(s),el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;},btn=(t,fn,c='btn subtle')=>{const b=el('button',c,t);b.type='button';b.onclick=fn;return b;};
const clean=s=>s.toLowerCase().replace(/’/g,"'"),tokens=s=>clean(s).match(/[a-z]+(?:'[a-z]+)?/g)||[],mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,median=a=>{if(!a.length)return 0;const s=[...a].sort((a,b)=>a-b);return s[Math.floor(s.length/2)]};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let ti=0,qi=0,recording=false,busy=false,recorder=null,stream=null,recognition=null,timer=null,started=0,blob=null,objectURL=null,ctx=null,buffer=null,wordSource=null,activeKey='',rawRecognition=[],recordKey='',loadEpoch=0,renderEpoch=0,recognitionDone=Promise.resolve(),recognitionStatus='';
const key=()=>ti+':'+qi,meta=()=>TOPICS[ti],question=()=>meta()[3][qi],practiceHistory=read('p1-meta-v1',{}),dbPromise=new Promise(resolve=>{try{const r=indexedDB.open('speaking-practice-part1',1);r.onupgradeneeded=()=>r.result.createObjectStore('recordings');r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null)}catch{resolve(null)}});
async function dbOp(mode,id,value){const db=await dbPromise;if(!db)return null;return new Promise(resolve=>{try{const tx=db.transaction('recordings',mode),s=tx.objectStore('recordings'),r=mode==='readonly'?s.get(id):value===null?s.delete(id):s.put(value,id);let result=null;r.onsuccess=()=>{result=r.result};tx.oncomplete=()=>resolve(result??(mode==='readwrite'?true:null));tx.onerror=()=>resolve(null);tx.onabort=()=>resolve(null)}catch{resolve(null)}})}
function persistText(){if(!activeKey)return;practiceHistory[activeKey]={...(practiceHistory[activeKey]||{}),text:q('transcript').value,segments:rawRecognition};save('p1-meta-v1',practiceHistory)}
function finishWord(){try{wordSource?.stop()}catch{}wordSource=null}
function setBlob(b){finishWord();buffer=null;blob=b||null;q('recorded').pause();if(objectURL)URL.revokeObjectURL(objectURL);objectURL=blob?URL.createObjectURL(blob):null;q('recorded').hidden=!blob;q('download').hidden=!blob;q('clear').disabled=!blob;if(blob){q('recorded').src=objectURL;q('download').href=objectURL;q('download').download='part1-'+key().replace(':','-')+(blob.type.includes('mp4')?'.m4a':blob.type.includes('ogg')?'.ogg':'.webm')}else q('recorded').removeAttribute('src')}
function setLocked(v){busy=v;q('record').disabled=v;q('transcript').readOnly=true;q('stop').disabled=!recording;q('analyse').disabled=v||!blob;q('clear').disabled=v||!blob;q('prev').disabled=v||qi===0;q('next').disabled=v||qi===meta()[3].length-1;document.querySelectorAll('.topic,.question,#newTab,#oldTab').forEach(e=>e.disabled=v)}
function renderTopics(){q('topics').replaceChildren();const search=clean(q('topicSearch').value);TOPICS.forEach((t,i)=>{if(!clean(t[0]).includes(search))return;const n=el('button','topic'+(i===ti?' active':''));n.type='button';n.append(el('span','',String(i+1)+'. '+t[0]),el('small','',t[3].length+' câu'));n.disabled=busy;n.onclick=()=>select(i,0);q('topics').append(n)});q('topicCount').textContent='· '+TOPICS.length}
function renderQuestions(){q('topicTitle').textContent=meta()[0];q('questionCount').textContent=meta()[3].length+' câu';q('questions').replaceChildren();meta()[3].forEach(([s],i)=>{const b=el('button','question'+(i===qi?' active':''));b.type='button';b.append(el('span','num',String(i+1).padStart(2,'0')),el('span','',s));if(practiceHistory[ti+':'+i]?.recorded)b.append(el('span','done','✓'));b.disabled=busy;b.onclick=()=>select(ti,i);q('questions').append(b)})}
function showGuide(){
 const typ=question()[1],g=GUIDES[typ],root=q('guideBody');root.replaceChildren();
 const ol=el('ol','answer-frame-list');
 for(const [label,phrases] of ANSWER_FRAMES[typ]){
  const li=el('li');li.append(el('strong','step-name',label+': '),el('span','step-phrases',phrases));ol.append(li);
 }
 root.append(ol,el('p','frame-note','Ngữ pháp: '+g.grammar),el('p','frame-note','Tham khảo Mat Clark '+g.source+' · Vận dụng linh hoạt, không cần dùng mọi bước.'));
 q('questionType').textContent=g.label;q('questionText').textContent=question()[0];showReferenceVocab(ti);
}
async function select(t,i){if(busy)return;persistText();speechSynthesisSafeCancel();ti=t;qi=i;activeKey=key();const epoch=++loadEpoch;renderEpoch++;rawRecognition=practiceHistory[activeKey]?.segments||[];recognitionStatus='';renderTopics();renderQuestions();showGuide();q('transcript').value=practiceHistory[activeKey]?.text||'';q('results').replaceChildren();setBlob(null);q('status').textContent='Sẵn sàng';setLocked(false);const b=await dbOp('readonly',activeKey);if(epoch===loadEpoch&&!busy){setBlob(b);q('status').textContent=b?'Có bản ghi đã lưu':'Sẵn sàng';setLocked(false);if(b)await analyze()}}
function speechSynthesisSafeCancel(){try{window.speechSynthesis?.cancel()}catch{}}
function speak(text,rate=.9,callbacks={}){if(!window.speechSynthesis){q('status').textContent='Trình duyệt không hỗ trợ giọng đọc.';return}finishWord();q('recorded').pause();speechSynthesisSafeCancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=rate;const voices=speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().replace('_','-')==='en-gb');const v=voices.sort((a,b)=>Number(/natural|enhanced|premium|neural/i.test(b.name))-Number(/natural|enhanced|premium|neural/i.test(a.name))||a.name.localeCompare(b.name))[0];if(v)u.voice=v;u.onstart=callbacks.start||null;u.onboundary=callbacks.boundary||null;u.onend=callbacks.end||null;u.onerror=callbacks.end||null;speechSynthesis.speak(u)}
function startRecognition(enabled){recognitionStatus=enabled?'Đang nhận dạng tự động':'Chỉ ghi âm';recognitionDone=Promise.resolve();if(!enabled)return;
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){recognitionStatus='Trình duyệt không hỗ trợ nhận dạng lời nói';return}
 try{const current=new SR(),recognitionKey=activeKey;recognition=current;current.lang='en-GB';current.continuous=true;current.interimResults=true;current.maxAlternatives=5;let finish;recognitionDone=new Promise(r=>finish=r);
 current.onresult=e=>{if(activeKey!==recognitionKey||recognition!==current)return;const pieces=[],segments=[];for(let i=0;i<e.results.length;i++){const r=e.results[i],str=r[0].transcript.trim();pieces.push(str);if(r.isFinal)segments.push({text:str,confidence:Number.isFinite(r[0].confidence)?r[0].confidence:null,at:(performance.now()-started)/1000,alternatives:Array.from(r).slice(0,5).map(x=>({text:x.transcript.trim(),confidence:Number.isFinite(x.confidence)?x.confidence:null}))})}rawRecognition=segments;q('transcript').value=pieces.join(' ').trim();};
 current.onerror=e=>{recognitionStatus='Không nhận dạng được lời nói ('+e.error+')';finish()};
 current.onend=()=>{if(recognition===current){recognition=null;if(q('transcript').value.trim())recognitionStatus='Đã nhận dạng lời nói';else if(recognitionStatus==='Đang nhận dạng tự động')recognitionStatus='Không nhận dạng được lời nói'}finish()};
 try{current.start()}catch(e){recognition=null;recognitionStatus='Không khởi động được nhận dạng';finish()}
 }catch{recognition=null;recognitionStatus='Không khởi động được nhận dạng'}}
async function startRecording(withRecognition=true){if(busy)return;loadEpoch++;renderEpoch++;if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){q('status').textContent='Cần trình duyệt hỗ trợ ghi âm và HTTPS.';return}try{setLocked(true);q('status').textContent='Đang xin quyền microphone…';stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});speechSynthesisSafeCancel();q('recorded').pause();finishWord();const types=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'];const mime=types.find(t=>MediaRecorder.isTypeSupported(t));recorder=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);let chunks=[];recordKey=key();recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onerror=()=>{q('status').textContent='Ghi âm gặp lỗi.';stopRecording()};recorder.onstop=async()=>{stream?.getTracks().forEach(t=>t.stop());stream=null;clearInterval(timer);const b=new Blob(chunks,{type:recorder.mimeType||chunks[0]?.type||'audio/webm'});recorder=null;recording=false;setBlob(b.size?b:null);await Promise.race([recognitionDone,new Promise(r=>setTimeout(r,4500))]);if(recognition){try{recognition.abort()}catch{}recognition=null}practiceHistory[recordKey]={text:q('transcript').value,segments:rawRecognition,recorded:!!b.size};save('p1-meta-v1',practiceHistory);const ok=b.size?await dbOp('readwrite',recordKey,b):null;q('status').textContent=b.size?(ok?'Đã lưu bản ghi':'Bản ghi chưa lưu được; hãy tải xuống'):'Không nhận được dữ liệu audio';q('record').classList.remove('recording');setLocked(false);renderQuestions();if(b.size)await analyze()};rawRecognition=[];q('transcript').value='';q('results').replaceChildren();recording=true;started=performance.now();recorder.start(250);q('record').classList.add('recording');setLocked(true);q('status').textContent='Đang ghi · 0:00';timer=setInterval(()=>{const sec=Math.floor((performance.now()-started)/1000);q('status').textContent='Đang ghi · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');if(sec>=120)stopRecording()},300);startRecognition(withRecognition)}catch(e){stream?.getTracks().forEach(t=>t.stop());stream=null;recording=false;setLocked(false);q('status').textContent='Không mở được microphone: '+(e.name==='NotAllowedError'?'hãy cấp quyền ghi âm.':'hãy kiểm tra thiết bị.')}}
function stopRecording(){if(!recording)return;recording=false;q('stop').disabled=true;try{recognition?.stop()}catch{}try{if(recorder?.state!=='inactive')recorder.stop()}catch{stream?.getTracks().forEach(t=>t.stop());setLocked(false)}}
async function clearRecording(){if(busy||!blob)return;if(!confirm('Xoá bản ghi của câu này?'))return;renderEpoch++;await dbOp('readwrite',key(),null);setBlob(null);q('transcript').value='';rawRecognition=[];practiceHistory[key()]={...practiceHistory[key()],text:'',segments:[],recorded:false};save('p1-meta-v1',practiceHistory);q('status').textContent='Đã xoá bản ghi';q('results').replaceChildren();renderQuestions()}
const linkRe=/\b(because|so|although|but|however|whereas|while|since|if|when|for example|for instance|as a result|also|in fact|especially|which|that means)\b/gi;
const reasonRe=/\b(because|since|as|so|that'?s why|the reason|for example|for instance|which means)\b/i;
const freqRe=/\b(always|usually|often|rarely|never|sometimes|every|once|twice|daily|weekly|weekends?|times? a|hardly ever|occasionally|regularly)\b/i;
const pastRe=/\b(was|were|had|did|went|got|bought|lost|kept|took|saw|used to|remember|made|learnt|learned|last|ago|when I was|childhood|liked|played)\b/i;
const perfectRe=/\b(i've|i have|we've|we have|have never|has|had never)\b/i;
const condRe=/\b(if|when|unless|depending on|depends on)\b/i;
const modalRe=/\b(would|could|might|i'd|wouldn't|couldn't)\b/i;
const grammarRules=[
[/\b(I|you|we|they) (is|wasn't is|has)\b/gi,m=>m[0]+' → '+m[1]+' '+(m[2].toLowerCase()==='has'?'have':'am/are'),'Kiểm tra hoà hợp chủ ngữ – động từ.'],
[/\b(he|she|it) (are|have|do)\b/gi,m=>m[0]+' → '+m[1]+' '+({are:'is',have:'has',do:'does'}[m[2].toLowerCase()]),'Kiểm tra hoà hợp chủ ngữ – động từ.'],
[/\b(did|didn't)\s+(went|bought|had|saw|took|made|lost|got|was|were)\b/gi,m=>m[0]+' → '+m[1]+' '+({went:'go',bought:'buy',had:'have',saw:'see',took:'take',made:'make',lost:'lose',got:'get',was:'be',were:'be'}[m[2].toLowerCase()]),'Sau did/didn’t dùng động từ nguyên mẫu.'],
[/\b(would|could|should|might|can|will)\s+(to\s+\w+|went|bought|was|were|has|had)\b/gi,m=>m[0]+' → kiểm tra động từ nguyên mẫu','Modal thường theo sau bằng động từ nguyên mẫu.'],
[/\b(enjoy|enjoys|enjoyed) to (\w+)\b/gi,m=>m[0]+' → enjoy + V-ing','Kiểm tra cấu trúc enjoy + V-ing.'],
[/\b(many|few|several) (people|things|shoes|friends|vegetables)\b/gi,null,''], // normal expression, not a fault
[/\b(much|a little) (friends|shoes|books|people|things|vegetables)\b/gi,m=>m[0]+' → many/few + danh từ số nhiều','Kiểm tra lượng từ với danh từ đếm được.'],
[/\b(very|too) more\b/gi,m=>m[0]+' → much more','Kiểm tra từ bổ nghĩa so sánh hơn.']
];
function analyseText(text,t,typ){const ws=tokens(text),n=ws.length,matches=[...text.matchAll(linkRe)].map(x=>x[0].toLowerCase()),filled=(text.match(/\b(um|uh|erm|hmm|er)\b/gi)||[]).length,repeat=[];for(let i=1;i<ws.length;i++)if(ws[i]===ws[i-1])repeat.push(ws[i]);let grammar=[];for(const [re,fn,why] of grammarRules)if(fn){for(const m of text.matchAll(re))grammar.push(fn(m)+' · '+why)}const criteria=[];
if(!n)return {ws,n,matches:[],filled,repeat,grammar,criteria,complex:false};
if(!reasonRe.test(text)&&n>0)criteria.push('Bổ sung một lý do hoặc ví dụ cụ thể, thay vì chỉ nêu câu trả lời.');
if(['freq','likefreq'].includes(typ)&&!freqRe.test(text))criteria.push('Chưa nhận thấy dấu hiệu tần suất rõ; thử once a week, on weekdays hoặc hardly ever.');
if(['past','compare'].includes(typ)&&!pastRe.test(text))criteria.push('Chưa thấy dấu hiệu thì quá khứ/mốc thời gian rõ; kể một lần cụ thể.');
if(typ==='experience'&&!perfectRe.test(text))criteria.push('Thử present perfect cho trải nghiệm, sau đó past simple cho một lần cụ thể nếu có.');
if(typ==='would'&&!modalRe.test(text))criteria.push('Cân nhắc would/could/might để trả lời giả định.');
if(['would','conditions','future'].includes(typ)&&!condRe.test(text))criteria.push('Thêm điều kiện hoặc hoàn cảnh cụ thể với if/when nếu phù hợp.');
if(['compare','prefer'].includes(typ)&&!(/\b(but|whereas|than|rather|prefer|instead|compared|more|less)\b/i.test(text)))criteria.push('Đối chiếu hai lựa chọn, không chỉ nêu một phía.');
if(typ==='types'&&!(/\b(another|also|second|as well|other|different)\b/i.test(text)))criteria.push('Nếu câu trả lời đang chỉ nêu một loại, phát triển thêm một loại khác.');
if(typ==='likefreq'&&!(/\b(like|love|enjoy|keen|fond|prefer|not really|don't)\b/i.test(text)))criteria.push('Nhớ trả lời rõ cả mức độ thích và tần suất.');
if(n<15)criteria.push('Phần lời nói nhận dạng khá ngắn; nếu đây là toàn bộ câu trả lời, thử thêm 1–2 chi tiết.');
if(n>100)criteria.push('Cân nhắc rút gọn để tập trung vào câu hỏi Part 1, tránh kể lan man.');
return {ws,n,matches:[...new Set(matches)],filled,repeat,grammar,criteria,complex:/\b(which|who|that|because|although|whereas|while|if|when|since|unless)\b/i.test(text)}}
function tone(frames){const p=frames.filter(f=>f.p!=null).map(f=>f.p).slice(-24);if(p.length<6)return '—';const n=Math.max(2,Math.floor(p.length/3)),a=median(p.slice(0,n)),b=median(p.slice(n,2*n)),c=median(p.slice(-n));return a-b>1.5&&c-b>1.5?'↘↗':c-a>1.5?'↗':c-a<-1.5?'↘':'→'}
function audioStats(data,duration){const f=data.frames,step=f.length>1?median(f.slice(1).map((x,i)=>x.t-f[i].t)):.02;let pauses=[],groups=[],i=0,start=0;while(i<f.length){if(!f[i].silent){i++;continue}let j=i;while(j<f.length&&f[j].silent)j++;if((j-i)*step>=.25){if(i>start){let seg=f.slice(start,i);if(seg.some(x=>!x.silent))groups.push({start:seg[0].t,end:seg.at(-1).t+step,tone:tone(seg)})}if(i>0&&j<f.length)pauses.push({start:f[i].t,end:f[j-1].t+step,length:(j-i)*step});start=j}i=j}if(start<f.length){const a=f.slice(start);if(a.some(x=>!x.silent))groups.push({start:a[0].t,end:a.at(-1).t+step,tone:tone(a)})}const speech=f.filter(x=>!x.silent);const pitch=f.filter(x=>x.p!=null).map(x=>x.p);return {frames:f,step,pauses,groups,spoken:speech.length*step,span:data.end-data.start,duration,pitchRange:pitch.length?Math.max(...pitch)-Math.min(...pitch):null,coverage:pitch.length/Math.max(1,speech.length)}}
function wordMap(ws,a){if(!a||!ws.length)return [];const f=a.frames.filter(x=>!x.silent);if(f.length<ws.length)return [];let weights=ws.map(w=>Math.max(1,Math.min(8,w.replace(/[^aeiouy]/g,'').length+Math.max(0,w.length-3)*.18))),sum=weights.reduce((x,y)=>x+y,0),total=0;return ws.map((w,i)=>{const start=f[Math.min(f.length-1,Math.floor(total/sum*f.length))].t;total+=weights[i];const end=Math.min(a.duration,f[Math.min(f.length-1,Math.max(0,Math.ceil(total/sum*f.length)-1))].t+a.step);let fs=a.frames.filter(x=>x.t>=start&&x.t<end);return {w,start,end,emphasis:median(fs.filter(x=>!x.silent).map(x=>x.energy)),tone:tone(fs)}})}
async function decoded(){if(buffer)return buffer;if(!blob)throw new Error('Chưa có bản ghi.');const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('Trình duyệt không hỗ trợ phân tích âm thanh.');ctx=ctx||new C();buffer=await ctx.decodeAudioData(await blob.arrayBuffer());return buffer}
function playSlice(start,end){if(!buffer||!ctx)return;try{finishWord();speechSynthesisSafeCancel();q('recorded').pause();const src=ctx.createBufferSource();src.buffer=buffer;src.connect(ctx.destination);wordSource=src;ctx.resume().then(()=>{if(wordSource===src)src.start(0,Math.max(0,start),Math.max(.03,Math.min(buffer.duration,end)-Math.max(0,start))) }).catch(()=>{});src.onended=()=>{if(wordSource===src)wordSource=null}}catch{}}
function card(title){const c=el('section','result');c.append(el('h3','',title));q('results').append(c);return c}
function bullet(c,lines){const u=el('ul');lines.filter(Boolean).forEach(x=>u.append(el('li','',x)));c.append(u)}
function metric(c,items){const m=el('div','metrics');items.forEach(([label,v])=>{const b=el('div','metric');b.append(el('span','',label),el('strong','',v));m.append(b)});c.append(m)}
function plot(canvas,a){const width=Math.max(260,canvas.clientWidth),height=175,dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=width*dpr;canvas.height=height*dpr;const c=canvas.getContext('2d');c.scale(dpr,dpr);const px=t=>35+(width-45)*t/Math.max(.1,a.duration),py=v=>85-Math.max(-12,Math.min(12,v))*5.2;c.fillStyle='#fbfcfa';c.fillRect(0,0,width,height);c.strokeStyle='#e3e8df';c.beginPath();for(const y of [30,85,145]){c.moveTo(30,y);c.lineTo(width-8,y)}c.stroke();c.fillStyle='#65736a';c.font='11px sans-serif';c.fillText('Cao',4,30);c.fillText('Thấp',4,145);c.fillText('0s',30,166);c.fillText(a.duration.toFixed(1)+'s',width-45,166);c.fillStyle='#f2e7d3';a.pauses.forEach(p=>c.fillRect(px(p.start),12,Math.max(2,px(p.end)-px(p.start)),133));c.strokeStyle='#b12746';c.lineWidth=2;c.beginPath();let last=null;for(const f of a.frames){if(f.p==null||f.silent){last=null;continue}if(last==null)c.moveTo(px(f.t),py(f.p));else c.lineTo(px(f.t),py(f.p));last=f}c.stroke()}
const weak={a:'/ə/',an:'/ən/',the:'/ðə/ hoặc /ði/',to:'/tə/',of:'/əv/',and:'/ən/',for:'/fə/',can:'/kən/',was:'/wəz/',have:'/əv/',at:'/ət/',but:'/bət/'};
function connected(ws){const found=[];for(let i=0;i<ws.length;i++){const w=ws[i],n=ws[i+1];if(weak[w])found.push(w+' → '+weak[w]+' khi không nhấn.');const p=IPA[w]?.replaceAll('/',''),r=IPA[n]?.replaceAll('/','').replace(/^[ˈˌ]/,'');if(p&&r){const c=p.at(-1),v=r[0];if(/[bdɡptkfvszmnlŋθðʃʒ]/.test(c)&&/[iɪeæɑɒɔʊuʌɜə]/.test(v))found.push(w+' + '+n+': /'+c+'/ + /'+v+'/ → ['+c+'‿'+v+'] (nối C–V, không thêm nguyên âm).')}}return [...new Set(found)].slice(0,12)}
async function analyze(){
 if(busy||!blob)return;
 const tag=++renderEpoch,t=meta(),typ=question()[1],guide=GUIDES[typ],topic=ti,questionText=question()[0];let text=q('transcript').value.trim(),s=analyseText(text,t,typ),ai=null,a=null,asrNote='';
 q('results').replaceChildren();setLocked(true);q('status').textContent='Đang phân tích bản ghi…';
 try{
  const b=await decoded();const features=ShadowEngine.features(b.getChannelData(0),b.sampleRate);a=audioStats(features,b.duration);
  const rawText=text;
  let second='';
  // Independent recording recognition is useful even when the first transcript looks plausible.
  // Only use the second result as evidence; never silently overwrite a differing transcript.
  const hasAudioAI=await p1AudioModelAvailable();
  if(!hasAudioAI&&b.duration>=1.5&&a.spoken>=.7){
   try{second=await p1TranscribeRecording(b);asrNote=second?'Đã đối chiếu bản ghi với nhận dạng Whisper trên thiết bị.':'';}catch(e){asrNote='Không chạy được nhận dạng thứ hai: '+e.message;}
  }
  try{ai=await p1AssessAudio(b,rawText,questionText,topic,a,guide,{segments:rawRecognition,second,typ});}catch(e){console.warn(e);}
  if(hasAudioAI&&!ai&&a.spoken>=.7&&b.duration>=1.5){
   try{second=await p1TranscribeRecording(b);asrNote=second?'AI âm thanh chưa chạy được; đã thử nhận dạng Whisper.':'';}catch(e){asrNote='Nhận dạng độc lập chưa thành công. '+e.message;}
   try{ai=await p1AssessAudio(b,rawText,questionText,topic,a,guide,{segments:rawRecognition,second,typ,textOnly:true});}catch(e){console.warn(e);}
  }
  if(tag!==renderEpoch)return;
  const resolved=p1ResolveEvidence(rawText,second,ai,rawRecognition);
  text=resolved.intended;s=analyseText(text,t,typ);
  // Store verbatim recognition only; contextual text remains distinct and is never reused as acoustic evidence.
  if(!rawText&&second){q('transcript').value=second;persistText();}
  if(tag!==renderEpoch)return;
  if(!text&&!ai)q('results').append(el('p','notice','Bản ghi đã lưu, nhưng chưa nhận dạng được lời nói. Vẫn phân tích các chỉ báo âm thanh có thể đo; thử Phân tích câu trả lời để nhận dạng lại. Không cần nhập transcript.'));
  if(asrNote)q('results').append(el('p','small',asrNote));
  q('results').append(el('p','small',ai?.audioEvidence?'AI âm thanh trên thiết bị · Band luyện tập ước tính.':ai?'AI ngữ cảnh văn bản · không chẩn đoán âm vị từ transcript.':'Chế độ dự phòng: chỉ báo âm thanh và bộ quy tắc, không phải band IELTS đã hiệu chuẩn.'));
  if(text||rawText){const tr=card('Transcript & ngữ cảnh');
   tr.append(el('p','small','Nhận dạng ban đầu (có thể nghe nhầm)'),el('p','vocab-revised',rawText||'—'));
   if(ai?.transcript?.trim()&&clean(ai.transcript)!==clean(rawText)&&clean(ai.transcript)!==clean(second))tr.append(el('p','small','AI đối chiếu lời nói'),el('p','vocab-revised',ai.transcript));
   if(second&&clean(second)!==clean(rawText))tr.append(el('p','small','Nhận dạng độc lập'),el('p','vocab-revised',second));
   tr.append(el('p','small','Ý định câu nói được suy ra'),el('p','vocab-revised',text||'Chưa xác định được'));
   if(resolved.uncertain)tr.append(el('p','notice','Có chỗ chưa chắc chắn về ý định; không tự kết luận lỗi phát âm từ khác biệt transcript.'));
   p1RenderContextCorrections(tr,ai);
  }
  const p=card('Pronunciation & intonation');appendClarkBand(p,'pronunciation',text,s,a,rawRecognition,ai);
  if(!ai?.audioEvidence){const tips=['Chưa có dữ liệu căn từng âm với từ thực tế; chưa thể kết luận lỗi phát âm cụ thể.'];if(a.coverage>=.20&&a.pitchRange!=null&&a.pitchRange<4)tips.push('Cao độ khá ít biến thiên: thử làm nổi bật từ chứa thông tin chính thay vì nhấn đều từng từ.');if(a.pauses.some(x=>x.length>=1.2))tips.push('Có những khoảng ngừng đủ dài làm gián đoạn nhịp; thử ngắt ở ranh giới ý thay vì giữa các từ.');bullet(p,tips);}
  const languageEvidence=resolved.uncertain?{...(ai||{}),uncertain:true}:ai;
  const f=card('Fluency and Coherence');appendClarkBand(f,'fluency',text,s,a,rawRecognition,languageEvidence);
  if(!ai&&!resolved.uncertain)bullet(f,[...s.criteria,...(s.repeat.length?['Từ lặp: '+[...new Set(s.repeat)].join(', ')]:[])]);
  const g=card('Grammatical Range and Accuracy');appendClarkBand(g,'grammar',text,s,a,rawRecognition,languageEvidence);
  if(!ai&&!resolved.uncertain)bullet(g,[...s.grammar,guide.grammar]);
  if(text)appendClarkVocab(q('results'),topic,text,ai,resolved);else {const sample=card('Câu trả lời cải tiến · Shadowing');sample.append(el('p','small','Chưa tạo được câu trả lời từ chính nội dung bạn nói vì chưa nhận dạng được từ. Bấm Phân tích câu trả lời để thử lại bản ghi.'));}
  q('status').textContent=text?'Đã phân tích câu trả lời':'Đã phân tích audio · chưa có transcript';
 }catch(e){q('results').append(el('p','notice','Không phân tích được bản ghi. '+e.message));q('status').textContent='Không phân tích được';}
 finally{setLocked(false);}
}
q('oldTab').onclick=()=>{q('oldTab').setAttribute('aria-selected','true');q('newTab').setAttribute('aria-selected','false');q('oldPane').hidden=false;q('newPane').hidden=true};q('newTab').onclick=()=>{q('oldTab').setAttribute('aria-selected','false');q('newTab').setAttribute('aria-selected','true');q('oldPane').hidden=true;q('newPane').hidden=false;q('recorded').pause();finishWord();speechSynthesisSafeCancel()};
q('record').onclick=()=>startRecording(true);q('stop').onclick=stopRecording;q('clear').onclick=clearRecording;q('analyse').onclick=analyze;q('questionSpeak').onclick=()=>speak(question()[0]);q('topicSearch').oninput=renderTopics;q('prev').onclick=()=>select(ti,qi-1);q('next').onclick=()=>select(ti,qi+1);q('recorded').onplay=()=>{finishWord();speechSynthesisSafeCancel()};q('enableAI').onclick=async()=>{await p1EnableAI();if(blob&&!busy)await analyze()};p1CheckAI();window.addEventListener('pagehide',()=>{persistText();stream?.getTracks().forEach(t=>t.stop());try{recognition?.abort()}catch{}});select(0,0);

