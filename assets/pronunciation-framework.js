'use strict';
// Pedagogical interpretation, not an official IELTS component scoring model.
// Official IELTS Speaking descriptors pp.1–2 take precedence over Mat Clark's older explanations.
const PF_DIMENSIONS=[
 {id:'clarity',title:'Intelligibility · Độ dễ hiểu',base:'Người nghe hiểu được phần lớn lời nói mà không phải cố gắng nhiều; đôi lúc cần nghe lại.',advanced:'Dễ hiểu ngay trong cả lượt nói; giọng địa phương không cản trở hiểu.',master:'Dễ hiểu gần như không cần nỗ lực ngay cả khi diễn đạt ý phức tạp.',cue:'Nghe bản ghi không đọc transcript trước. Đánh dấu đoạn cần nghe lại; không đánh giá dựa vào giọng Anh–Anh hay Anh–Mỹ.',evidence:'Cần người nghe hoặc mô hình độ dễ hiểu đã hiệu chỉnh. ASR confidence không phải điểm intelligibility.'},
 {id:'sounds',title:'Sounds · Âm vị và độ rõ của từ',base:'Lỗi âm vị đôi khi ảnh hưởng độ rõ nhưng không làm mất nghĩa thường xuyên.',advanced:'Từ và âm vị rõ trong lời nói liền mạch; sai sót nhỏ không làm khó hiểu.',master:'Các tương phản âm cần thiết cho nghĩa được giữ ổn định, kể cả khi nói nhanh tự nhiên.',cue:'Nghe nguyên âm, phụ âm cuối và cặp âm dễ nhầm; sửa âm ảnh hưởng nghĩa trước.',evidence:'IPA mẫu không phải âm thực tế. Cần căn âm vị/từ và mô hình nhận diện âm để xác nhận lỗi.'},
 {id:'wordstress',title:'Word stress · Trọng âm từ',base:'Có trọng âm từ phù hợp, nhưng độ nổi bật chưa nhất quán.',advanced:'Nhấn âm tiết đúng, giảm nhẹ âm tiết khác khi thích hợp trong lời nói liền mạch.',master:'Giữ trọng âm từ linh hoạt, rõ ràng ngay khi nhịp và trọng tâm câu thay đổi.',cue:'Dựa vào IPA và nghe độ dài, cao độ, cường độ, chất lượng nguyên âm; không chỉ nghe âm tiết to nhất.',evidence:'Cần căn âm tiết. Đường cao độ đơn lẻ không xác định được trọng âm từ.'},
 {id:'focus',title:'Sentence stress · Trọng tâm thông tin',base:'Có nhấn thông tin quan trọng, dù đôi lúc nhấn đều hoặc chưa đúng trọng tâm.',advanced:'Nhấn thông tin mới, đối lập hoặc từ cần làm rõ; giảm độ nổi bật của thông tin đã biết.',master:'Chuyển trọng tâm tinh tế theo ngữ cảnh, cảm xúc và ý định giao tiếp.',cue:'Xác định trước ý định, sau đó nghe từ nổi bật về cao độ, thời lượng, cường độ; chấp nhận nhiều trọng tâm hợp nghĩa.',evidence:'Cần đối chiếu câu hỏi, ngữ cảnh và mốc từ đáng tin. Cường độ cao không tự đồng nghĩa với nhấn đúng.'},
 {id:'groups',title:'Thought groups · Chia cụm ý',base:'Ranh giới cụm nhìn chung hợp lý; đôi lúc ngắt làm nhịp thiếu tự nhiên.',advanced:'Các cụm đi cùng đơn vị nghĩa; biết chuyển ý, kéo nhẹ âm cuối hoặc đặt lại cao độ tự nhiên.',master:'Chia cụm linh hoạt theo ý nghĩa và đối thoại, kể cả khi nói dài hoặc thay đổi ý.',cue:'Nghe chỗ kết ý, chuyển ý; phân biệt nghỉ để suy nghĩ với nghỉ phá vỡ cụm từ.',evidence:'Khoảng nghỉ đo được chỉ là dấu hiệu; cần phân tích cú pháp, ngữ nghĩa, độ dài âm cuối và pitch reset.'},
 {id:'intonation',title:'Intonation · Ngữ điệu theo ý định',base:'Có sử dụng ngữ điệu hữu ích, nhưng chưa duy trì ổn định.',advanced:'Lên, xuống, giữ hoặc kết hợp đường giọng phù hợp cách chốt ý, liệt kê, đối lập, chuyển ý và câu hỏi.',master:'Điều khiển đường giọng tinh tế để truyền tải thái độ, hàm ý và ý nghĩa trong nhiều tình huống.',cue:'Không coi rising/falling là đáp án cứng. Nghe chức năng cụ thể rồi so sánh với các cách diễn đạt hợp lý.',evidence:'Đồ thị cao độ cho biết xu hướng; chưa tự kết luận xu hướng đúng hay sai về nghĩa.'},
 {id:'rhythm',title:'Rhythm & connected speech · Nhịp và nối âm',base:'Có nhịp và một số kết nối tự nhiên; đôi lúc nhấn đều, tốc độ dồn hoặc ngắt quãng.',advanced:'Duy trì nhịp, phối hợp dạng mạnh/yếu, nối hoặc giảm âm khi phù hợp, không giảm độ rõ.',master:'Dùng các đặc điểm kết nối lời nói linh hoạt và bền vững, phù hợp tốc độ, register và nghĩa.',cue:'Tham khảo Rachel về cách âm thay đổi trong thực tế; ưu tiên mẫu Anh–Anh của Keith, không bắt buộc flap T Mỹ hay nuốt âm.',evidence:'Có thể gợi ý hiện tượng từ IPA nhưng cần nhận diện âm thực tế mới xác minh được linking, assimilation hoặc elision.'}
];
const PF_LEVELS=[['','Chưa đủ bằng chứng'],['0','Nền tảng chưa vững'],['1','Nền tảng band 6'],['2','Đặc điểm phát triển của band 8'],['3','Kiểm soát tinh tế, bền vững']];
function pfReview(values){
 if(!Array.isArray(values)||values.length!==PF_DIMENSIONS.length||values.some(v=>v==null||v===''||!['0','1','2','3'].includes(String(v))))return {band:null,goal:'Chưa kết luận',detail:'Cần đánh giá đủ 7 khía cạnh bằng việc nghe lại; không thay dữ liệu thiếu bằng điểm thấp.'};
 const nums=values.map(Number);
 if(nums.some(n=>n===0))return {band:'<6',goal:'Cần củng cố nền tảng',detail:'Có ít nhất một khía cạnh nền tảng chưa vững. Ưu tiên sửa yếu tố gây khó hiểu; đây là phân loại luyện tập thận trọng, không phải band chính thức.'};
 if(nums.every(n=>n===3))return {band:'>8',goal:'Dấu hiệu nâng cao',detail:'Có đặc điểm rất linh hoạt trong mẫu này; phải kiểm tra ở nhiều lượt nói tự do mới có thể xác nhận mức cao.'};
 if(nums.every(n=>n>=2))return {band:'8',goal:'Đạt mục tiêu 7+ trong lần đối chiếu',detail:'Đã đánh dấu đầy đủ nền tảng và các đặc điểm phát triển. Cần kiểm tra khả năng duy trì khi nói dài và đổi chủ đề.'};
 if(nums.some(n=>n>=2))return {band:'7',goal:'Dấu hiệu đạt mục tiêu 7+',detail:'Đủ các nền tảng và có một số đặc điểm ở mức phát triển. Đây là đối chiếu rubric nội bộ, chưa được hiệu chỉnh với giám khảo.'};
 return {band:'6',goal:'Đang phát triển tới 7+',detail:'Đã có nền tảng, cần vận dụng linh hoạt và ổn định hơn để thể hiện đặc điểm của band 8.'};
}
function pfEl(t,c,txt){const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;}
function renderPronunciationFramework(root,{audio=null,review=false}={}){
 const block=pfEl('section','pf-review'),intro=pfEl('div','row band-heading');
 intro.append(pfEl('strong','','Pronunciation Assessment Framework'),pfEl('span','band-badge','Mục tiêu: 7+'));
 block.append(intro,pfEl('p','small','Nói rõ, có nhịp và truyền tải đúng ý. Không yêu cầu giống hệt người bản xứ hay một đường cao độ mẫu.'));
 if(review){
  const evidence=audio?'Audio đã có: '+audio.groups.length+' cụm ước lượng từ ngắt nghỉ; '+audio.pauses.length+' khoảng nghỉ đo được. Đối chiếu với biểu đồ và nghe lại.':'Chưa có audio đã phân tích. Ghi âm hoặc nghe lại bản ghi trước khi tự đối chiếu.';
  block.append(pfEl('p','small',evidence));
 }
 const table=pfEl('div','pf-dimensions'),selects=[];
 const result=pfEl('div','pf-outcome'),badge=pfEl('strong','','Chưa kết luận'),reason=pfEl('p','small','Cần nghe lại và chọn bằng chứng cho từng khía cạnh.'),next=pfEl('p','small','');
 result.append(badge,reason,next);
 const update=()=>{const r=pfReview(selects.map(x=>x.value));badge.textContent=r.band?'Band tham khảo '+r.band+' · '+r.goal:r.goal;reason.textContent=r.detail;const weak=PF_DIMENSIONS.filter((_,i)=>['0','1'].includes(selects[i].value));next.textContent=r.band&&weak.length?'Ưu tiên: '+weak.map(x=>x.title.split(' · ')[0]).join(', ')+'.':'';};
 PF_DIMENSIONS.forEach((d,i)=>{
  const row=pfEl('div','pf-dimension'),label=pfEl('strong','',String(i+1)+'. '+d.title);
  row.append(label,pfEl('p','small',d.cue));
  const detail=pfEl('details','pf-detail');detail.append(pfEl('summary','','Tiêu chí & bằng chứng'),pfEl('p','','Nền tảng: '+d.base),pfEl('p','','Phát triển: '+d.advanced),pfEl('p','','Nâng cao: '+d.master),pfEl('p','small',d.evidence));
  row.append(detail);
  if(review){const sel=pfEl('select','band-select');sel.setAttribute('aria-label','Đối chiếu '+d.title);PF_LEVELS.forEach(([v,n])=>{const o=pfEl('option','',n);o.value=v;sel.append(o)});sel.value='';sel.onchange=update;selects.push(sel);row.append(sel);}
  table.append(row);
 });
 if(review){const outer=pfEl('details','band-rubric');outer.append(pfEl('summary','','Nghe lại và đối chiếu 7 khía cạnh'),table,result);block.append(outer);}
 else block.append(table);
 const link=pfEl('a','pf-link','Xem framework, mức band và nguyên tắc luyện nói tự nhiên →');link.href='./pronunciation-framework.html';if(review)block.append(link);
 block.append(pfEl('p','small','Nguồn: IELTS Speaking Band Descriptors (tr. 1–2), Mat Clark – The Marking System (tr. 20–22); Rachel & Keith làm nguồn thực hành. Điểm tự đối chiếu không phải kết quả chấm tự động.'));
 root.append(block);return block;
}
