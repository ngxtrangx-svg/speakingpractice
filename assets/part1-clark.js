'use strict';
// Training rubric adapted from the supplied Mat Clark, IELTS Speaking, pp. 13–23.
// These are LOCAL indicators, not calibrated IELTS scoring models.
const CLARK_BANDS=['<6','6','7','8','>8'];
const CLARK_RUBRIC={
 pronunciation:[
 'Người nghe thường phải cố gắng để hiểu; trọng âm hoặc ngữ điệu chưa ổn định.',
 'Phần lớn lời nói dễ hiểu; có lúc nhấn từ, nhấn câu và dùng ngữ điệu phù hợp, dù còn lỗi.',
 'Hiểu được hầu hết lời nói; biết chia cụm ý, nhấn trọng tâm và thay đổi nhịp/giọng để truyền đạt nghĩa.',
 'Dễ hiểu xuyên suốt; phối hợp trọng âm, cao độ, tốc độ và âm lượng hiệu quả; chỉ đôi lúc có lỗi nhỏ.',
 'Các đặc điểm phát âm được vận dụng linh hoạt, tự nhiên và tinh tế; hầu như không gây khó hiểu.'
 ],
 fluency:[
 'Khó duy trì câu trả lời; ngập ngừng/lặp lại thường làm gián đoạn ý hoặc liên kết chưa rõ.',
 'Phát triển được ý; dùng một số cách liên kết, đôi lúc chưa chính xác hoặc có ngập ngừng.',
 'Phát triển ý khá dễ dàng, đúng trọng tâm; liên kết linh hoạt, ngập ngừng không cản trở hiểu.',
 'Ý được triển khai dễ dàng, mạch lạc và sát câu hỏi; liên kết chính xác, chỉ đôi lúc ngập ngừng.',
 'Triển khai ý tự nhiên, nhuần nhuyễn; liên kết rất linh hoạt, sự ngập ngừng hiếm khi do tìm ngôn ngữ.'
 ],
 grammar:[
 'Cấu trúc còn hạn chế hoặc lỗi ở cấu trúc cơ bản thường xuyên, có thể cản trở nghĩa.',
 'Kết hợp cấu trúc đơn và phức; lỗi thường không làm mất nghĩa, cấu trúc phức có thể sai.',
 'Dùng đa dạng cấu trúc, mệnh đề và thì thích hợp; nhiều câu đúng, còn một số lỗi nhỏ.',
 'Dùng linh hoạt nhiều cấu trúc phức một cách chính xác; phần lớn câu không lỗi, đôi lúc sơ suất.',
 'Kiểm soát cấu trúc rất linh hoạt, chính xác và tự nhiên; lỗi hiếm, không ảnh hưởng nghĩa.'
 ]
};
const clarkUnique=a=>[...new Set(a)];
function clarkGrammarEvidence(text,s){
 const patterns=[
 ['mệnh đề nguyên nhân/nhượng bộ',/\b(because|although|even though|since)\s+(i|you|he|she|it|we|they|\w+\s+(is|are|was|were|can|could|would|has|have))\b/i],
 ['mệnh đề điều kiện/thời gian',/\b(if|when|whenever|unless|while)\s+(i|you|he|she|it|we|they|\w+\s+(is|are|was|were))\b/i],
 ['mệnh đề quan hệ',/\b(which|who|that)\s+(is|are|was|were|has|have|can|could|i|we|they|you|he|she)\b/i],
 ['modal',/\b(would|could|should|might|may|can|will)\s+(?!to\b)[a-z]+\b/i],
 ['perfect',/\b(?:have|has|had|'ve|'s|'d)\s+(?:\w+ed|been|done|gone|seen|had|made|taken|bought|lost|kept|thought|known|felt|tried|written|read|met|found)\b/i],
 ['continuous',/\b(?:am|is|are|was|were|be|been|'m|'re|'s)\s+\w+ing\b/i],
 ['so sánh',/\b(?:more|less|better|worse|rather)\b.{0,40}\bthan\b/i],
 ['bị động',/\b(?:be|been|being|is|are|was|were)\s+(?:\w+ed|made|built|known|done|given|told|seen)\b/i]
 ];
 return patterns.filter(([,re])=>re.test(text)).map(([n])=>n);
}
function clarkEstimate(kind,text,s,a,segments=[]){
 const out=(band,why)=>({band,why});
 const n=s.n, ratio=(x)=>x/Math.max(1,n);
 if(kind==='grammar'){
  if(!n)return {...out(null,'Đã có thể phân tích audio; kiểm tra ngữ pháp cần nhận dạng từ và câu. Không cần nhập transcript thủ công.'),status:'Cần nhận dạng lời nói'};if(n<12)return {...out(null,'Đã nhận dạng một đoạn ngắn; cần thêm bằng chứng để ước tính phạm vi ngữ pháp.'),status:'Đã nhận dạng · chưa quy band'};
  const features=clarkGrammarEvidence(text,s),errors=s.grammar.length;
  const band=errors>=2&&ratio(errors)>.07?'<6':errors>0?(features.length>=3&&ratio(errors)<.035?'7':'6'):features.length>=4&&n>=45?'8':features.length>=2&&n>=24?'7':features.length>=1?'6':null;
  return out(band,'Dấu hiệu cấu trúc: '+(features.join(', ')||'chưa đủ rõ')+'. '+errors+' mẫu lỗi được bộ quy tắc phát hiện. Chưa kiểm tra được toàn bộ lỗi, cách dùng thì và nghĩa câu.');
 }
 if(kind==='fluency'){
  if(!a&&!n)return {...out(null,'Chưa có audio hoặc lời nói nhận dạng.'),status:'Chưa có dữ liệu'};
  const long=a?a.pauses.filter(p=>p.length>=.8):[];
  const why=(a?'Đã phân tích nhịp nói, khoảng nghỉ và thời lượng. '+long.length+' khoảng nghỉ dài. ':'Chưa có audio để đo nhịp nói. ')+(n?'Đã nhận dạng lời nói để xem dấu hiệu liên kết. Chưa quy band chỉ từ số từ nối hay tốc độ.':'Chưa nhận dạng lời nói; phần mạch lạc và liên kết ý chưa thể kết luận.');
  return {...out(null,why),status:a?(n?'Đã phân tích · chưa quy band':'Đã phân tích audio'):'Đã đọc lời nói'};
 }
 return out(null,'Đối chiếu Pronunciation Assessment Framework; không suy band từ ASR confidence hoặc biên độ cao độ.');
}
function appendClarkBand(card,kind,text,s,a,segments){
 const result=clarkEstimate(kind,text,s,a,segments),block=el('div','clark-band'),top=el('div','row band-heading');
 top.append(el('strong','','Band luyện tập'),el('span','band-badge',result.band?'Band '+result.band:(result.status||'Đã phân tích · chưa quy band')));
 block.append(top,el('p','small',result.band?'Ước tính từ tín hiệu (độ tin cậy thấp). '+result.why:result.why));
 const guide=el('details','band-rubric'), summary=el('summary','','Đối chiếu IELTS Band Descriptors & Mat Clark'), list=el('div','rubric-list');
 guide.append(summary);
 CLARK_BANDS.forEach((band,i)=>{const row=el('div','rubric-row');row.append(el('b','','Band '+band),el('span','',CLARK_RUBRIC[kind][i]));list.append(row)});
 guide.append(list,el('p','small','Chọn mức phù hợp sau khi nghe/đọc lại. Đây là mức tự đối chiếu, không thay thế bài thi đầy đủ.'));
 const select=el('select','band-select');select.setAttribute('aria-label','Tự đối chiếu mức band');
 const def=el('option','','Chưa tự đối chiếu');def.value='';select.append(def);
 CLARK_BANDS.forEach(b=>{const opt=el('option','','Band '+b);opt.value=b;select.append(opt)});
 const label=el('p','small','');select.onchange=()=>{label.textContent=select.value?'Mức bạn tự đối chiếu: Band '+select.value:''};guide.append(select,label);block.append(guide);card.append(block);
}
// Selective vocabulary from Part One Topic List (1.9), with conservative contextual substitutions.
// Each row: source expression, meaning, regex for the learner's existing phrase, replacement.
const CLARK_VOCAB={
 0:{source:'Topic 18: Computers; Topic 8: Email (tr. 59, 67)',rules:[
 ['browse websites','lướt các trang web',/\b(?:look at|look through|go through) websites\b/i,'browse websites'],
 ['surf the net','lướt Internet',/\b(?:browse the internet|surf the internet)\b/i,'surf the net'],
 ['computer-literate','thành thạo sử dụng máy tính',/\b(?:good at using computers|skilled at using computers)\b/i,'computer-literate'],
 ['by hand','làm bằng tay',/\bwrite manually\b/i,'write by hand'],
 ['conk out on someone','máy đột nhiên hỏng',/\b(?:my (?:old )?(?:computer|laptop|tablet)) (?:suddenly stopped working|suddenly broke down)\b/i,m=>m[0].replace(/(?:suddenly stopped working|suddenly broke down)$/i,'conked out on me')]
 ]},
 1:{source:'Topic 19: Collecting things (tr. 68)',rules:[
 ['rare','hiếm',/\b(?:stamps that are very hard to find)\b/i,'rare stamps'],
 ['sought-after','được nhiều người săn tìm',/\b(?:in high demand|wanted by many collectors)\b/i,'sought-after'],
 ['a one-off','độc nhất',/\bthe only one of its kind\b/i,'a one-off'],
 ['accumulate','tích lũy dần',/\b(?:gradually gather) (?:stamps|coins)\b/i,m=>m[0].replace(/gather/i,'accumulate')],
 ['once in a blue moon','rất hiếm khi',/\b(?:only once in a great while|once in a very long while)\b/i,'once in a blue moon']
 ]},
 2:{source:'Topic 24: Shopping (tr. 71)',rules:[
 ['market stall','quầy hàng trong chợ',/\b(?:small stalls at the market|small stands at the market)\b/i,'market stalls'],
 ['haggle','mặc cả',/\b(?:bargain over|negotiate) the prices?\b/i,'haggle over prices'],
 ['inexpensive','không đắt',/\b(?:not very expensive|quite cheap)\b/i,'inexpensive'],
 ['pricey','hơi đắt',/\b(?:rather expensive|quite expensive)\b/i,'quite pricey'],
 ['genuine','hàng thật',/\b(?:authentic products|real products)\b/i,'genuine products'],
 ['rip someone off','tính giá quá cao/lừa khách',/\b(?:charge me far too much|cheat me by charging too much)\b/i,'rip me off']
 ]},
 3:{source:'Topic 34: Travelling; Topic 33: Public transport (tr. 77–79)',rules:[
 ['see the sights','tham quan địa điểm nổi tiếng',/\b(?:visit the famous sights|visit the main tourist attractions)\b/i,'see the sights'],
 ['go sightseeing','đi tham quan',/\b(?:go to see tourist attractions|visit tourist attractions)\b/i,'go sightseeing'],
 ['off the beaten track','nơi ít khách du lịch',/\b(?:places that few tourists visit|places where few tourists go)\b/i,'places off the beaten track'],
 ['jam-packed','đông nghịt',/\b(?:extremely crowded|really crowded)\b/i,'jam-packed'],
 ['get stuck in traffic','kẹt xe',/\b(?:get caught in a traffic jam)\b/i,'get stuck in traffic']
 ]},
 4:{source:'Topic 10: Writing; Topic 8: Email (tr. 59–61)',rules:[
 ['put pen to paper','viết bằng tay',/\b(?:write things by hand|write something by hand)\b/i,'put pen to paper'],
 ['jot down','ghi nhanh',/\b(?:quickly write down|write down quickly)\b/i,'jot down'],
 ['handwritten','viết tay',/\b(?:letters written by hand)\b/i,'handwritten letters'],
 ['snail mail','thư gửi bưu điện (thân mật)',/\b(?:send letters through the post|send letters by post)\b/i,'send letters by snail mail'],
 ['illegible','khó đọc vì chữ không rõ',/\b(?:my handwriting is impossible to read)\b/i,'my handwriting is illegible']
 ]},
 7:{source:'Topic 11: Clothes; Topic 24: Shopping (tr. 61–62, 71) · liên quan',rules:[
 ['hard-wearing','bền khi sử dụng nhiều',/\b(?:shoes that last a long time|shoes that withstand a lot of wear)\b/i,'hard-wearing shoes'],
 ['well-made','được làm tốt',/\b(?:shoes that are well made|shoes that are made well)\b/i,'well-made shoes'],
 ['stylish','hợp thời trang',/\b(?:fashionable shoes|trendy shoes)\b/i,'stylish shoes'],
 ['pricey','hơi đắt',/\b(?:quite expensive|rather expensive)\b/i,'quite pricey'],
 ['pick out','chọn',/\b(?:choose a pair of shoes|select a pair of shoes)\b/i,'pick out a pair of shoes']
 ]},
 9:{source:'Topic 12: School (tr. 62)',rules:[
 ['off by heart','thuộc lòng',/\b(?:learn|learnt|learned) (?:it|them) by heart\b/i,m=>m[0].replace(/by heart$/i,'off by heart')],
 ['thought-provoking','gợi suy nghĩ',/\b(?:made me think deeply)\b/i,'was thought-provoking'],
 ['monotonous','đơn điệu, lặp đi lặp lại',/\b(?:repetitive and boring|boring and repetitive)\b/i,'monotonous'],
 ['cram','học nhồi trước kỳ thi',/\b(?:study intensively just before the exam)\b/i,'cram for the exam'],
 ['easy-going','thoải mái, dễ tính',/\b(?:relaxed and easy to get along with)\b/i,'easy-going']
 ]},
 11:{source:'Topic 35: Names (tr. 79)',rules:[
 ['nickname','biệt danh',/\b(?:informal name|short name that friends call me)\b/i,'nickname'],
 ['surname','họ',/\bfamily name\b/i,'surname'],
 ['run-of-the-mill','bình thường, không có gì đặc biệt (hơi coi nhẹ)',/\bvery ordinary names\b/i,'run-of-the-mill names'],
 ['be named after','được đặt tên theo ai',/\bI was given my grandfather's name\b/i,'I was named after my grandfather']
 ]},
 12:{source:'Topic 14: Friends (tr. 63–64)',rules:[
 ['hang out with','dành thời gian cùng bạn bè (thân mật)',/\b(?:spend time with my friends|socialise with my friends)\b/i,'hang out with my friends'],
 ['get together','gặp gỡ nhau',/\b(?:meet up with each other|meet up)(?!\s+with)\b/i,'get together'],
 ['shared interests','sở thích chung',/\b(?:similar hobbies|interests in common)\b/i,'shared interests'],
 ['sociable','thích giao tiếp',/\b(?:my friend likes meeting new people|my friend enjoys socialising)\b/i,'my friend is sociable'],
 ['a sounding board','người lắng nghe để cùng suy nghĩ về vấn đề',/\b(?:someone I can talk through my problems with)\b/i,'a sounding board for me']
 ]},
 13:{source:'Topic 45: Relaxation (tr. 85) · liên quan',rules:[
 ['take a breather','nghỉ một lát',/\b(?:take a short break|stop for a short break)\b/i,'take a breather'],
 ['unwind','thư giãn sau khi căng thẳng',/\b(?:relax after work|relax after a long day)\b/i,m=>m[0].replace(/^relax/i,'unwind')],
 ['put my feet up','ngồi thư giãn, nghỉ ngơi',/\bI (?:sit down and relax|sit and relax)\b/i,'I put my feet up'],
 ['take it easy','nghỉ ngơi, không làm gì quá sức',/\b(?:rest and not do much|rest without doing much)\b/i,'take it easy']
 ]},
 14:{source:'Topic 36: Food; Topic 47: Healthy eating (tr. 79–80, 87) · liên quan',rules:[
 ['nutritious','giàu dinh dưỡng',/\b(?:full of nutrients|rich in nutrients)\b/i,'nutritious'],
 ['vitamins and minerals','vitamin và khoáng chất',/\b(?:vitamins as well as minerals)\b/i,'vitamins and minerals'],
 ['flavour','hương vị',/\b(?:a slightly bitter taste|a slightly sour taste)\b/i,m=>m[0].replace(/taste$/i,'flavour')],
 ['appetising','trông hấp dẫn',/\b(?:looks very tasty|looks delicious)\b/i,'looks appetising'],
 ['munch','nhai/ăn (thân mật)',/\b(?:snack on raw carrots|eat raw carrots as a snack)\b/i,'munch on raw carrots']
 ]}
};
function clarkVocabSuggestions(topic,text){
 const set=CLARK_VOCAB[topic];if(!set)return null;
 const suggestions=[],used=[];
 for(const [term,meaning,re,replacement] of set.rules){
  if(term==='snail mail'&&!/\b(email|e-mail|online|digital messages?|electronic messages?)\b/i.test(text))continue;
  const match=text.match(re);if(!match||used.some(([a,b])=>match.index<b&&match.index+match[0].length>a))continue;
  let after=typeof replacement==='function'?replacement(match):replacement;
  if(!after||after.trim().toLowerCase()===match[0].toLowerCase())continue;
  if(/^[A-Z]/.test(match[0]))after=after[0].toUpperCase()+after.slice(1);
  suggestions.push({term,meaning,before:match[0],after,start:match.index});used.push([match.index,match.index+match[0].length]);
 }
 return {source:set.source,suggestions:suggestions.slice(0,4)};
}
function appendClarkVocab(root,topic,text){
 const data=clarkVocabSuggestions(topic,text);if(!data||!text.trim())return;
 const panel=el('section','result vocab-upgrade');panel.append(el('h3','','Gợi ý nâng cấp từ vựng'),el('p','small','Mat Clark §1.9 · '+data.source+' · Không chấm Lexical Resource.'));
 if(!data.suggestions.length){panel.append(el('p','muted','Chưa tìm thấy cụm nào trong câu trả lời khớp ngữ cảnh của từ vựng Mat Clark. Giữ cách diễn đạt hiện tại thay vì thêm từ hoặc idiom gượng ép.'));}
 else {
  panel.append(el('p','small','Chỉ chọn thay thế nếu phù hợp nghĩa, sắc thái và cách nói tự nhiên. Không bắt buộc chèn idiom khi câu gốc đã tốt. Kiểm tra lại chủ ngữ, thì và ngữ cảnh.'));
  data.suggestions.forEach(item=>{const row=el('div','vocab-row');row.append(el('strong','',item.term),el('p','small',item.meaning),el('p','',item.before+' → '+item.after),btn('▶ Nghe cụm gợi ý',()=>speak(item.after)));panel.append(row)});
  let revised=text;[...data.suggestions].sort((a,b)=>b.start-a.start).forEach(x=>{revised=revised.slice(0,x.start)+x.after+revised.slice(x.start+x.before.length)});
  const d=el('details','guide');d.append(el('summary','','Xem câu trả lời với các thay thế'),el('p','vocab-revised',revised),btn('▶ Nghe câu trả lời',()=>speak(revised)));panel.append(d);
 }
 root.append(panel);
}
