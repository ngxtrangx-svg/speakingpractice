'use strict';
let p1Cloud=null;
function p1CloudConfig(){return p1Cloud;}
function p1InitCloud(){
 const url=q('cloudURL'),key=q('cloudKey'),status=q('cloudStatus');
 const update=()=>{status.textContent=p1Cloud?'Đã lưu cấu hình cho phiên này. Sẽ kiểm tra kết nối khi phân tích.':'Chưa kết nối Azure/GPT.';};
 q('saveCloud').onclick=()=>{try{const u=new URL(url.value.trim());if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!key.value.trim())throw Error();p1Cloud={url:u.href,key:key.value.trim()};key.value='';update();}catch{status.textContent='Cần URL HTTPS không kèm tham số và function key.';}};
 q('disconnectCloud').onclick=()=>{p1Cloud=null;key.value='';update();};
 update();
}
async function p1CloudAssess(buffer,question,topic,guide,a){
 const config=p1Cloud;if(!config)throw Error('Chưa cấu hình dịch vụ.');
 // Resample to mono 16 kHz PCM. Azure receives raw signed little-endian samples.
 const offline=new OfflineAudioContext(1,Math.ceil(buffer.duration*16000),16000);
 const src=offline.createBufferSource();src.buffer=buffer;src.connect(offline.destination);src.start();
 const resampled=await offline.startRendering(),samples=resampled.getChannelData(0);
 const pcm=new Uint8Array(samples.length*2),view=new DataView(pcm.buffer);
 for(let i=0;i<samples.length;i++){const s=Math.max(-1,Math.min(1,samples[i]));view.setInt16(i*2,s<0?s*32768:s*32767,true);}
 let binary='';for(let i=0;i<pcm.length;i+=16384)binary+=String.fromCharCode(...pcm.subarray(i,i+16384));
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),190000);
 try{
  const r=await fetch(config.url,{method:'POST',headers:{'Content-Type':'application/json','x-functions-key':config.key},body:JSON.stringify({audio:btoa(binary),question,topic,vocab:P1_REFERENCE_VOCAB[topic]||[],source:CLARK_VOCAB[topic]?.source||'',guide:guide.grammar,acoustic:{pauses:a.pauses.slice(0,80).map(p=>({start:p.start,end:p.end,length:p.length})),groups:a.groups.slice(0,80),duration:a.duration}}),signal:controller.signal});
  if(!r.ok)throw Error('HTTP '+r.status);const result=await r.json();if(result.provider!=='azure-gpt'||typeof result.transcript!=='string'||!result.transcript.trim()||!result.pronunciation||!result.grammar||!result.fluency)throw Error('Dịch vụ chưa trả về kết quả đầy đủ.');return result;
 }finally{clearTimeout(timeout);}
}
function appendAzureWordErrors(root,ai){
 const words=Array.isArray(ai.words)?ai.words:[], flagged=words.filter(w=>Number.isFinite(w.accuracy)&&w.accuracy<75||w.error==='Mispronunciation');
 if(!flagged.length){root.append(el('p','small','Azure chưa đánh dấu từ phát âm thấp trong bản ghi này. Điều đó không bảo đảm mọi âm vị đều chính xác.'));return;}
 const box=el('details','guide');box.open=true;box.append(el('summary','','Các từ cần luyện lại ('+flagged.length+')'));
 box.append(el('p','small','Điểm từ và thời gian lấy từ Azure en-GB; không coi chênh lệch giọng vùng miền là lỗi. Chỉ hiển thị âm vị khi dịch vụ cung cấp tên âm.'));
 for(const w of flagged){const row=el('div','vocab-row');row.append(el('strong','',w.word+' · '+(Number.isFinite(w.accuracy)?Math.round(w.accuracy)+'/100':'cần kiểm tra')));
 const phones=(w.phonemes||[]).filter(p=>p.name&&Number.isFinite(p.accuracy)&&p.accuracy<75);if(phones.length)row.append(el('p','small','Âm cần kiểm tra: '+phones.map(p=>'/'+p.name+'/ ('+Math.round(p.accuracy)+')').join(', ')));
 const us=(w.usPhonemes||[]).filter(p=>p.name&&Number.isFinite(p.accuracy)&&p.accuracy<75);if(us.length)row.append(el('p','small','Đối chiếu en-US (không dùng để kết luận lỗi giọng Anh–Anh): '+us.map(p=>'/'+p.name+'/').join(', ')));const correction=ai.wordFeedback?.find(x=>Number(x.index)===w.index);if(correction?.fix)row.append(el('p','',correction.fix));
 if(Number.isFinite(w.start)&&Number.isFinite(w.end)&&w.end>w.start)row.append(btn('▶ Tôi',()=>playSlice(w.start,w.end)));row.append(btn('▶ Mẫu từ',()=>speak(w.word)));box.append(row);}
 root.append(box);
}
function appendShadowGuide(root,revised,ai){
 const heading=el('h4','','Pronunciation & intonation · Shadowing');root.append(heading);
 const groups=Array.isArray(ai?.shadow)&&ai.shadow.length?ai.shadow.filter(x=>x&&typeof x.text==='string'):[];
 if(groups.length){root.append(el('p','small','Gợi ý cách đọc mẫu: nhấn từ mang nghĩa, ngắt theo cụm ý, ngữ điệu linh hoạt. Đây là hướng dẫn, không phải đường cao độ đo trực tiếp từ audio mẫu.'));
  for(const g of groups){const row=el('div','shadow-group');row.append(el('strong','',g.marked||g.text),el('p','small',g.intonation||''));if(g.ipa)row.append(el('p','small','IPA: '+g.ipa));if(g.connected)row.append(el('p','small','Connected speech: '+g.connected));const player=root.querySelector('.shadow-audio');if(player&&Number.isFinite(g.start)){row.append(btn('▶ Nghe cụm mẫu',()=>{finishWord();speechSynthesisSafeCancel();q('recorded').pause();player.currentTime=g.start;player.ontimeupdate=()=>{if(Number.isFinite(g.end)&&player.currentTime>=g.end){player.pause();player.ontimeupdate=null;}};player.play().catch(()=>{});}));}else row.append(btn('▶ Nghe cụm (giọng trình duyệt)',()=>speak(g.text)));root.append(row);}return;
 }
 root.append(el('p','small','Gợi ý luyện theo câu (chưa có AI phân tích chi tiết).'));
 for(const chunk of revised.match(/[^.!?]+[.!?]*/g)||[revised]){if(!chunk.trim())continue;const row=el('div','shadow-group');row.append(el('strong','',chunk.trim()));const cs=connected(tokens(chunk));if(cs.length)row.append(el('p','small','Connected speech tham khảo: '+cs.slice(0,4).join(' · ')));row.append(btn('▶ Nghe câu',()=>speak(chunk.trim())));root.append(row);}
}
