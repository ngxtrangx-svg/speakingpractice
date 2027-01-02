'use strict';
// IELTS Speaking - Học nhanh, rút gọn, pp. 11–12, 15–46, 49, 51.
// Keep source stems, with concise Vietnamese glosses.
const P1_OPENER_GROUPS = {
  like:{label:'Sở thích / không thích',page:11,items:[
    ["I'm a big fan of …","Tôi rất thích …"],
    ["I've always been into …","Trước giờ tôi vẫn thích …"],
    ["I'm not that keen on …","Tôi không thích … lắm"],
    ["… isn't really my thing.","… không phải sở thích của tôi."],
    ["What I love about … is …","Điều tôi thích ở … là …"]
  ]},
  yesno:{label:'Yes / No',page:11,items:[
    ["Yeah, absolutely.","Có chứ."],
    ["Yes and no.","Vừa có vừa không."],
    ["Not as much as I'd like to.","Không nhiều như tôi muốn."],
    ["I used to, but not anymore.","Trước đây có, giờ thì không."],
    ["To be honest, not really.","Nói thật là không hẳn."]
  ]},
  freq:{label:'Tần suất / thói quen',page:11,items:[
    ["I tend to …","Tôi thường có xu hướng …"],
    ["Most of the time, I …","Phần lớn thời gian, tôi …"],
    ["Every now and then, I …","Thỉnh thoảng, tôi …"],
    ["I hardly ever …","Tôi hầu như không …"],
    ["Whenever I get the chance, I …","Hễ có dịp là tôi …"]
  ]},
  prefer:{label:'So sánh / lựa chọn',page:11,items:[
    ["If I had to choose, I'd go for …","Nếu phải chọn, tôi chọn …"],
    ["I'd much rather …","Tôi thích … hơn nhiều (+ động từ nguyên mẫu)."],
    ["I'm more of a … person.","Tôi thuộc kiểu người thích …"],
    ["It depends on my mood, but …","Còn tuỳ tâm trạng, nhưng …"]
  ]},
  past:{label:'Kể chuyện quá khứ / hồi nhỏ',page:11,items:[
    ["When I was a kid, I used to …","Hồi nhỏ tôi hay …"],
    ["As far as I can remember, …","Theo tôi nhớ thì …"],
    ["Back when I was at school, …","Hồi còn đi học, …"]
  ]},
  future:{label:'Kế hoạch tương lai',page:12,items:[
    ["I'm hoping to …","Tôi đang mong sẽ …"],
    ["I can see myself …","Tôi hình dung mình sẽ … (+ V-ing)."],
    ["If everything goes well, I'll …","Nếu mọi chuyện suôn sẻ, tôi sẽ …"],
    ["I doubt I'll …","Tôi không nghĩ mình sẽ …"]
  ]},
  general:{label:'Mở đầu linh hoạt',page:49,items:[
    ["I'd say …","Tôi nghĩ là …"],
    ["Generally speaking, …","Nói chung, …"],
    ["To be honest, …","Thành thật mà nói, …"],
    ["To some extent, yes.","Ở một mức độ nào đó thì có."],
    ["It depends on …","Còn tuỳ vào …"]
  ]},
  natural:{label:'Mở đầu tự nhiên trong hội thoại',page:51,items:[
    ["Well, to be honest, …","À, nói thật thì …"],
    ["Oh, definitely.","Ồ, chắc chắn rồi."],
    ["Yeah, I'd say so.","Ừ, tôi nghĩ vậy."],
    ["Not really, no.","Không hẳn đâu."],
    ["Funnily enough, …","Thú vị là … (khi có sự trùng hợp bất ngờ)."]
  ]}
};
// Topic-specific source stems, shown only for appropriate questions (zero-based topic/question IDs).
const P1_TOPIC_OPENERS = {
  '0:3':[[35,"I can't imagine life without …","Tôi không thể hình dung cuộc sống thiếu …"]],
  '1:1':[[40,"I still keep … because …","Tôi vẫn giữ … vì …"]],
  '1:0':[[40,"I still keep … because …","Tôi vẫn giữ … vì …"]],
  '4:1':[[31,"I hardly write anything by hand these days, except …","Dạo này tôi hầu như không viết tay, trừ …"]],
  '6:0':[[24,"My parents always told me to …","Bố mẹ luôn dặn tôi phải …"]],
  '6:3':[[24,"My parents always told me to …","Bố mẹ luôn dặn tôi phải …"]],
  '7:0':[[43,"I usually end up buying …","Rốt cuộc tôi thường mua …"]],
  '7:3':[[43,"When it comes to shoes, I go for …","Về giày dép, tôi chọn …",true]],
  '8:1':[[36,"Everywhere you look, there are …","Nhìn đâu cũng thấy …"]],
  '8:3':[[36,"Everywhere you look, there are …","Nhìn đâu cũng thấy …"]],
  '9:2':[[29,"The subject I enjoyed most was …","Môn tôi thích nhất là …"]],
  '9:1':[[29,"I find it easier to focus when …","Tôi dễ tập trung hơn khi …"]],
  '10:3':[[22,"I try to recycle …, but …","Tôi cố tái chế …, nhưng …"]],
  '11:0':[[27,"I'm terrible with names, so …","Tôi rất kém nhớ tên, nên …"]],
  '11:1':[[27,"I'm terrible with names, so …","Tôi rất kém nhớ tên, nên …"]],
  '11:3':[[27,"I'm terrible with names, so …","Tôi rất kém nhớ tên, nên …"]],
  '13:0':[[45,"By the end of the day, I'm usually …","Đến cuối ngày, tôi thường …"]],
  '13:1':[[45,"By the end of the day, I'm usually …","Đến cuối ngày, tôi thường …"]],
  '14:0':[[42,"I could eat … every day.","Tôi có thể ăn … mỗi ngày."]],
  '14:2':[[42,"The one thing I can't eat is …","Thứ duy nhất tôi không ăn được là …"]]
};
function p1QuestionOpeners(topic,index,type){
  const groupRows=(group,indices)=>indices.map(i=>[P1_OPENER_GROUPS[group].page,...P1_OPENER_GROUPS[group].items[i]]);
  let rows=[];
  const question=TOPICS[topic][3][index][0];
  if(type==='likefreq')rows=[...groupRows('like',[0,2,4]),...groupRows('freq',[0,2,3])];
  else if(type==='like')rows=groupRows('like',/^what kind/i.test(question)?[0,1,4]:[0,1,2,3,4]);
  else if(type==='dislike')rows=groupRows('like',[2,3]);
  else if(type==='yesno'){
    // First-person activity answers cannot be used unchanged for questions about people in general.
    rows=/^do you\b/i.test(question)?groupRows('yesno',[0,1,2,3,4]):[...groupRows('yesno',[0,1,4]),...groupRows('natural',[2,3])];
  }else if(type==='past')rows=groupRows('past',/child|kid|younger/i.test(question)?[0,1,2]:/school/i.test(question)?[1,2]:[1]);
  else if(type==='experience')rows=/childhood/i.test(question)?[...groupRows('past',[1,0]),...groupRows('natural',[1,3])]:[...groupRows('natural',[1,3,4]),...groupRows('general',[0,2])];
  else if(type==='freq')rows=groupRows('freq',/see|forget|feel tired|get new opportunities/i.test(question)?[0,1,2,3]:[0,1,2,3,4]);
  else if(type==='prefer')rows=groupRows('prefer',[0,1,2,3]);
  else if(type==='compare')rows=[...groupRows('past',[1]),...groupRows('general',[0,1])];
  else if(type==='future')rows=[...groupRows('general',[0,2]),[12,"If …, I'll …","Nếu …, tôi sẽ …",true]];
  else if(type==='would')rows=/choose|prefer|would you like to use/i.test(question)?groupRows('prefer',[0,1]):[...groupRows('general',[0,2,4])];
  else if(type==='wh'||type==='conditions')rows=[...groupRows('general',[0,4]),...groupRows('freq',[0,1])];
  else rows=[...groupRows('general',[0,1,2]),...groupRows('natural',[0,2])];
  const merged=[...(P1_TOPIC_OPENERS[topic+':'+index]||[]),...rows];
  return merged.filter((r,i)=>merged.findIndex(s=>s[1]===r[1])===i);
}
function renderP1Openers(root,topic,index,type){
  const box=el('section','p1-opener-bank');
  box.append(el('h4','','Sentence openers'),el('p','frame-note','Chọn một cách mở đầu phù hợp với ý thật của bạn, sau đó triển khai theo khung ở trên.'));
  const list=(rows)=>{const grid=el('div','reference-vocab-grid');for(const [page,phrase,meaning,adapted] of rows){
    const item=el('div','reference-vocab-item');item.append(el('strong','',phrase),el('span','',meaning+' · tr. '+page+(adapted?' (vận dụng)':'')));grid.append(item)
  }return grid};
  box.append(list(p1QuestionOpeners(topic,index,type)));
  const all=el('details','p1-opener-all');all.append(el('summary','','Xem toàn bộ sentence openers Part 1'));
  for(const group of Object.values(P1_OPENER_GROUPS)){all.append(el('h5','',group.label),list(group.items.map(r=>[group.page,...r])))}
  box.append(all,el('p','frame-note','Nguồn: IELTS Speaking – Học nhanh, rút gọn, tr. 11–12, 49, 51 và các trang theo chủ đề.'));
  root.append(box);
}
