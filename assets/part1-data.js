/* Question text supplied by the learner. Coaching is paraphrased from Mat Clark, IELTS Speaking, pp. 25–51, with adaptations for modern practice. */
const TOPICS=[
["Computers / Tablets","computer,tablet,screen,portable,keyboard,device,work,study,online,battery,software",["a portable device","work remotely","come in handy","run out of battery"],[
["Would you like to use a computer or tablet?","would"],["In what conditions would you use a computer or tablet?","conditions"],["When was the first time you used a computer or tablet?","past"],["What would your life be like without computers or tablets?","would"],["In what conditions would it be difficult for you to use a computer or tablet?","conditions"]]],
["Collecting things","collect,collection,kept,childhood,memories,objects,items,store,drawer,shelf,valuable",["sentimental value","a keepsake","build up a collection","store things away"],[
["Do you collect things?","yesno"],["Are there any things you have kept from your childhood?","experience"],["Would you keep old things for a long time? Why?","would"],["Where do you usually keep things you need?","wh"]]],
["Street market","market,stall,vendor,shopping,produce,price,food,local,shop,mall,bargain",["fresh produce","street vendors","haggle over prices","a lively atmosphere"],[
["What do people usually buy on the street market?","types"],["Do you prefer to go shopping in the shopping mall or on the street market?","prefer"],["When was the last time you went to a street market?","past"],["Are there many street markets in China?","yesno"]]],
["Travelling","travel,window,journey,trip,train,plane,view,family,seat,road,scenery",["a window seat","scenic views","a family road trip","pass the time"],[
["Do you prefer to sit by the window when travelling?","prefer"],["Did you have a long journey with your family as a child?","past"]]],
["Paper / Writing letters","paper,craft,letter,handwritten,write,pen,notebook,fold,card,childhood,notes",["handwritten correspondence","a personal touch","jot down notes","fold paper into shapes"],[
["Have you made any crafts with paper?","experience"],["Do you still write physical letters?","yesno"],["Do people still keep handwritten letters today?","yesno"],["Do you carry paper and pens with you when you go out?","yesno"],["What did you like to do with paper as a child?","past"]]],
["Losing things / Lost and found","lose,lost,find,found,owner,police,keys,item,belongings,return,report,social",["track down the owner","hand it in","misplace my belongings","a lost-property office"],[
["What will you do if you find something lost by others?","future"],["Do you report to the police when finding something lost by others? Why?","yesno"],["Have you ever lost things?","experience"],["Will you post on social media if you lose your item?","future"],["Have you ever lost your keys?","experience"]]],
["Being polite / Politeness","polite,respect,manners,thank,please,child,parents,occasion,behaviour,kindness,people",["mind your manners","show consideration","treat people with respect","set a good example"],[
["How did you learn to be polite as a child?","past"],["Do you think being polite is very important?","opinion"],["On what occasions should we be polite?","conditions"],["What did you do to show your politeness as a child?","past"]]],
["Shoes","shoes,shoe,buy,online,comfortable,fashion,price,spend,footwear,pair,fit",["a good fit","value for money","everyday footwear","prioritise comfort over style"],[
["Do you like buying shoes? How often?","likefreq"],["Have you ever bought shoes online?","experience"],["How much money do you usually spend on shoes?","wh"],["Which do you prefer, fashionable shoes or comfortable shoes?","prefer"]]],
["Advertisements","advertisement,advertising,ad,ads,phone,computer,online,train,product,bought,brand,commercial",["targeted advertising","catch my attention","make an impulse purchase","a memorable campaign"],[
["Have you ever bought something because of an advertisement?","experience"],["Do you often see advertisements when you are on your phone or computer?","freq"],["Is there an advertisement that made an impression on you when you were a child?","past"],["Do you see a lot of advertising on trains or other transport?","freq"],["Do you like advertisements?","like"],["What kind of advertising do you like?","like"]]],
["Secondary school","school,subject,teacher,student,lesson,class,secondary,maths,study,favourite,friend",["settle into a new school","struggle with a subject","look back fondly","a supportive teacher"],[
["Do you remember your first day at secondary school?","past"],["Were there any subjects that you found difficult at secondary school?","past"],["What was your favourite subject at secondary school?","past"],["Is there anything you miss about your secondary school?","yesno"]]],
["Rubbish / Recycling","rubbish,waste,recycle,recycling,sort,plastic,paper,bin,street,environment,reduce",["separate household waste","recycling facilities","pick up litter","reduce single-use plastic"],[
["Is waste sorting common in your country?","yesno"],["Did you recycle when you were a kid?","past"],["What do you do when you see rubbish on the street?","conditions"],["How do you recycle things like paper and plastic?","wh"]]],
["Remembering names","name,names,remember,forget,memory,people,recognise,repeat,association,embarrassed",["put a name to a face","jog my memory","make a mental association","slip my mind"],[
["Is it easy for you to remember people's names?","yesno"],["How do you remember people's names?","wh"],["How do you feel when people can't remember your name?","wh"],["Do you often forget people's names?","freq"]]],
["Friends","friend,friends,meet,group,home,out,spend,time,place,close,friendship,hang",["catch up with friends","keep in touch","a close-knit group","have a lot in common"],[
["Is there a difference between where you meet friends now and where you used to meet them in the past?","compare"],["Why are some places suitable for meeting while others are not?","reason"],["Do you prefer to spend time with one friend or with a group of friends?","prefer"],["Would you invite friends to your home?","would"],["How important are friends to you?","opinion"],["Do you often go out with your friends?","freq"],["Where do you often meet each other?","wh"],["What do you usually do with your friends?","wh"],["Do you have a friend you have known for a long time?","experience"]]],
["Tiredness","tired,tiring,energy,rest,sleep,work,study,exhausted,feel,friends,relax",["feel worn out","get a good night's sleep","recharge my batteries","take a short break"],[
["Do you often feel tired?","freq"],["When would you feel tired?","conditions"],["What do you do when you feel tired?","wh"],["When you feel tired, do you still go out with your friends?","conditions"]]],
["Fruit and vegetables","fruit,vegetables,vegetable,food,eat,buy,market,healthy,plant,grow,child,dislike",["seasonal produce","a balanced diet","grow vegetables at home","not to my taste"],[
["How often do you eat fruit and vegetables?","freq"],["Where do you usually buy fruit and vegetables?","wh"],["What kind of fruits and vegetables do you dislike?","dislike"],["Were there any kind of fruits and vegetables you disliked as a child?","past"],["Do people in your country like planting vegetables?","yesno"]]],
["Opportunities","opportunities,opportunity,activity,activities,experience,try,learn,challenge,chance,child,skills",["step outside my comfort zone","seize an opportunity","take on a challenge","broaden my horizons"],[
["Did you have any opportunities to take part in new activities as a child?","past"],["Should people try as many different things as they can?","opinion"],["Do you like taking on new opportunities?","like"],["Do you often get new opportunities","freq"]]]
];
const GUIDES={
 description:{label:"Basic description",source:"§1.2 · tr. 28–32",steps:["Nêu đặc điểm chính","Thêm chi tiết hoặc giải thích","Bổ sung đặc điểm khác nếu cần"],patterns:["What stands out is that…","Another thing worth mentioning is…"],grammar:"Mệnh đề that/which, tính từ cụ thể.",focus:"Tạo một bức tranh rõ ràng bằng chi tiết, tránh liệt kê khô."},
 like:{label:"Liking",source:"§1.3 · tr. 33–35",steps:["Nêu mức độ yêu thích","Nói rõ điều cụ thể bạn thích","Giải thích lý do hoặc ví dụ"],patterns:["I'm quite fond of…","What appeals to me is…"],grammar:"like/enjoy + danh từ hoặc V-ing; because/which.",focus:"Diễn đạt sở thích bằng nhiều cách tự nhiên, không chỉ lặp like."},
 dislike:{label:"Disliking",source:"§1.4 · tr. 36–37",steps:["Nêu điều không thích","Chỉ ra đặc điểm cụ thể","Giải thích lý do; có thể đối chiếu"],patterns:["I'm not particularly keen on…","I find … rather…"],grammar:"dislike + V-ing, because, although.",focus:"Chọn mức độ không thích chính xác thay vì dùng hate mọi lúc."},
 types:{label:"Types of",source:"§1.5 · tr. 38–41",steps:["Nêu một loại phổ biến","Mô tả hoặc giải thích đặc điểm","Thêm một loại khác và chi tiết"],patterns:["One common type is…","Another kind you often see is…"],grammar:"relative clauses, comparatives, quantifiers.",focus:"Phát triển 1–2 loại thay vì liệt kê nhiều danh từ không giải thích."},
 wh:{label:"Wh- question",source:"§1.6 · tr. 42–44",steps:["Trả lời đúng what/where/how ngay","Thêm bối cảnh hoặc cách làm","Giải thích bằng ví dụ ngắn"],patterns:["Usually, I…","For instance, when…"],grammar:"Present simple cho thói quen; when/if để nêu trường hợp.",focus:"Trả lời trực tiếp, thay đổi cách làm theo tình huống nếu có."},
 freq:{label:"How often / frequency",source:"§1.6 · tr. 42–44",steps:["Nêu tần suất cụ thể","Phân biệt hai hoàn cảnh nếu hợp lý","Giải thích sự khác nhau"],patterns:["It depends on…","On weekdays…, whereas at weekends…"],grammar:"Adverbs of frequency, present simple, if/when.",focus:"Tần suất rõ ràng; không chỉ nói often rồi dừng."},
 yesno:{label:"Yes / No",source:"§1.7 · tr. 45–47",steps:["Đưa ra câu trả lời trực tiếp","Thêm lý do hoặc chi tiết","Nếu phù hợp, nêu ngoại lệ hoặc mặt đối lập"],patterns:["Generally speaking, yes…","Not really, although…"],grammar:"because, although, whereas; không cần ép câu trả lời thành cả yes và no.",focus:"Tránh lặp lại nguyên câu hỏi và không bắt buộc phải chọn cả hai phía."},
 would:{label:"Would / hypothetical",source:"§1.8 · tr. 48–51",steps:["Nêu lựa chọn hoặc mong muốn","Nói rõ tình huống giả định","Phát triển hệ quả hoặc lý do"],patterns:["If I had the chance, I'd…","I might consider… because…"],grammar:"Would/could/might; second conditional: if + past simple, would + V.",focus:"Dùng modal đúng ngữ cảnh; không gượng ép điều kiện nếu không cần."},
 conditions:{label:"Wh- / situations",source:"§1.6, §1.8 · tr. 42–51",steps:["Nêu hoàn cảnh thứ nhất","Giải thích phản ứng trong hoàn cảnh đó","Đối chiếu một tình huống khác"],patterns:["It depends on the situation…","If…, I'd… / When…, I…"],grammar:"if/when + mệnh đề; chọn present hoặc would theo ý nghĩa.",focus:"So sánh các hoàn cảnh thật khác nhau và phát triển lý do."},
 past:{label:"Past experience / description",source:"§1.2, §1.6 · áp dụng",steps:["Nêu mốc thời gian hoặc trả lời trực tiếp","Kể chi tiết cụ thể","Nêu lý do, cảm xúc hoặc kết quả"],patterns:["When I was younger, I…","I remember … because…"],grammar:"Past simple; past continuous khi mô tả bối cảnh; used to cho thói quen cũ.",focus:"Có chi tiết thật cụ thể, giữ thì quá khứ nhất quán."},
 experience:{label:"Have you ever / experience",source:"§1.7 · áp dụng",steps:["Xác nhận có/không trải nghiệm","Nếu có, kể một lần cụ thể; nếu không, giải thích","Nêu kết quả hoặc cảm xúc"],patterns:["Yes, I've…","The last time was… / I've never…, but…"],grammar:"Present perfect cho trải nghiệm, past simple cho sự kiện có mốc thời gian.",focus:"Chuyển thì hợp lý khi kể một lần cụ thể."},
 prefer:{label:"Preference / comparison",source:"§1.3, §1.6 · áp dụng",steps:["Chọn lựa chọn bạn ưu tiên","Nêu một lý do cụ thể","So sánh với lựa chọn còn lại"],patterns:["I'd rather…","I tend to prefer… because…"],grammar:"prefer A to B, would rather + V, comparatives.",focus:"Đừng chỉ nêu lựa chọn: giải thích sự đánh đổi."},
 compare:{label:"Comparison",source:"§1.6 · áp dụng",steps:["Nêu điểm khác biệt chính","Mô tả trước đây","Mô tả hiện tại và lý do thay đổi"],patterns:["I used to…, but now…","Whereas in the past…"],grammar:"used to, past simple, present simple, whereas.",focus:"Làm rõ cả hai phía và lý do chuyển đổi."},
 reason:{label:"Why / explanation",source:"§1.2, §1.6 · áp dụng",steps:["Nêu nguyên nhân chính","Phát triển bằng tình huống cụ thể","Thêm nguyên nhân hoặc đối chiếu"],patterns:["The main reason is that…","For example…"],grammar:"because, since, so, relative clauses.",focus:"Đưa ra nguyên nhân, không lặp lại câu hỏi."},
 opinion:{label:"Opinion / degree",source:"§1.7 · áp dụng",steps:["Nêu quan điểm hoặc mức độ","Giải thích lý do","Thêm ví dụ hoặc điều kiện ngoại lệ"],patterns:["I'd say it's fairly important…","That's mainly because…"],grammar:"modals, because/although, conditionals.",focus:"Lập trường rõ và có lý do, không cần câu trả lời dài."},
 future:{label:"Future / real conditional",source:"§1.8 · áp dụng",steps:["Nói bạn sẽ làm gì","Nêu điều kiện thực tế","Giải thích mục đích hoặc cách xử lý"],patterns:["If that happens, I'll…","I would probably… if…"],grammar:"First conditional: if + present, will + V; would cho giả định.",focus:"Phân biệt tình huống có thể xảy ra với giả định."},
 likefreq:{label:"Liking + frequency",source:"§1.3, §1.6 · tr. 33–44",steps:["Nêu mức độ thích","Nêu tần suất cụ thể","Thêm lý do hoặc hoàn cảnh"],patterns:["I'm quite keen on…","I usually… once or twice a…"],grammar:"enjoy + V-ing, frequency expressions, because.",focus:"Trả lời cả hai vế của câu hỏi."}
};
if(typeof module!=='undefined')module.exports={TOPICS,GUIDES};

/* Cấu trúc diễn giải từ Mat Clark, §1.2–1.8. Các dạng bổ sung là cách vận dụng, không phải mục riêng trong sách. */
const ANSWER_FRAMES = {
 description:[
  ["Mở đầu & dẫn ý 1","Well, the first thing I'd mention is that… / What stands out is that…"],
  ["Đặc điểm 1 + chi tiết","[Đặc điểm]. In fact, … / …, which means…"],
  ["Chuyển sang đặc điểm 2","Another thing worth mentioning is that… / On top of that, …"],
  ["Phát triển ý 2","… because… / For instance, …"]
 ],
 like:[
  ["Nêu sở thích chung","Generally speaking, I'm quite keen on… / I'd say I'm rather fond of…"],
  ["Cụ thể hoá sở thích","In particular, I'm really into… / To be more specific, I enjoy…"],
  ["Giải thích lý do","That's mainly because… / What appeals to me is…"],
  ["Thêm sở thích khác (nếu phù hợp)","I'm also quite interested in…, especially… / As well as that, … because…"]
 ],
 dislike:[
  ["Nêu điều không thích","I'm not particularly keen on… / I'm not a big fan of…"],
  ["Cụ thể hoá điều không thích","More specifically, I can't stand… / What bothers me most is…"],
  ["Nêu nguyên nhân","That's partly because… / I find it rather… when…"],
  ["Bổ sung điều khác (nếu phù hợp)","I'm also not too fond of… / Another thing I find frustrating is… because…"]
 ],
 types:[
  ["Mở đầu: phạm vi đa dạng","There are quite a few different types of… / There's a wide variety of…"],
  ["Loại 1 + đặc điểm","The most common is probably… / One reason it's so common is that…"],
  ["Loại 2 + đặc điểm","Another type worth mentioning is… / What makes it different is…"],
  ["Bổ sung hoặc kết ý (tuỳ chọn)","You can also find… / These tend to be less common than…"]
 ],
 wh:[
  ["Mở đầu: tuỳ hoàn cảnh (nếu có)","It really depends on the situation. / Usually, I…"],
  ["Tình huống A + trả lời","If I'm…, I'll usually… / When I…, I tend to…"],
  ["Chi tiết hoặc lý do","That's because… / For instance, …"],
  ["Đối chiếu tình huống B","Whereas if I'm…, I'll… / On the other hand, when…, I…"]
 ],
 freq:[
  ["Nêu tần suất / điều kiện","It depends on… / On average, I… once or twice a…"],
  ["Tình huống A + tần suất","If I'm…, I'll usually… / On weekdays, I tend to…"],
  ["Giải thích","That's mainly because… / It gives me a chance to…"],
  ["Tình huống B đối lập","Whereas at weekends, I… / If I'm busy, I rarely…"]
 ],
 yesno:[
  ["Trả lời theo mức độ","Generally, yes. / Not really. / To some extent, I'd say…"],
  ["Phát triển câu trả lời","That's especially true when… / The main reason is that…"],
  ["Mặt khác hoặc ngoại lệ (nếu hợp lý)","That said, … / However, there are times when…"],
  ["Chốt quan điểm (tuỳ chọn)","So overall, I'd say… / On balance, …"]
 ],
 would:[
  ["Nêu mong muốn hoặc lựa chọn","I'd probably consider…-ing. / I wouldn't be particularly interested in…"],
  ["Điều kiện giả định","If I had the chance, I'd… / If I were in that situation, I would…"],
  ["Lý do hoặc hệ quả","That would allow me to… / I could… because…"],
  ["Bổ sung hệ quả (tuỳ chọn)","I might also be able to… / Another advantage would be…"]
 ],
 conditions:[
  ["Mở đầu: tuỳ tình huống","I think it depends on the circumstances. / There are a couple of situations…"],
  ["Tình huống A + phản ứng","If…, I'll… / If I were…, I'd probably…"],
  ["Giải thích","That's because… / In that case, …"],
  ["Đối chiếu tình huống B","Whereas if…, I'd… / On the other hand, when…, I…"]
 ],
 past:[
  ["Trả lời / đặt mốc quá khứ","When I was younger, … / I remember… quite clearly."],
  ["Kể chi tiết cụ thể","Back then, I used to… / The first time I…, I…"],
  ["Phát triển lý do hoặc kết quả","That was mainly because… / What happened was…"],
  ["Nhận xét / cảm xúc (tuỳ chọn)","Looking back, I'd say… / What I remember most is…"]
 ],
 experience:[
  ["Xác nhận trải nghiệm","Yes, I have. / I've never actually…"],
  ["Nêu lần cụ thể hoặc lý do chưa có","The last time was when… / I haven't had the chance because…"],
  ["Chi tiết hoặc kết quả","I remember that… / In the end, …"],
  ["Nhận xét (tuỳ chọn)","Since then, I've… / I'd probably… if I had the chance."]
 ],
 prefer:[
  ["Nêu lựa chọn","I'd rather… / Generally, I tend to prefer… to…"],
  ["Lý do ưu tiên","What I like about it is… / It's mainly because…"],
  ["So sánh hai lựa chọn","Compared with…, it's… / Whereas the other option…"],
  ["Ngoại lệ (tuỳ chọn)","That said, if…, I might… instead."]
 ],
 compare:[
  ["Nêu điểm khác biệt chính","There's quite a difference. / One major change is that…"],
  ["Mô tả trước đây","In the past, I used to… / When I was younger, …"],
  ["Đối chiếu hiện tại","Whereas now, I tend to… / These days, I'm more likely to…"],
  ["Giải thích sự thay đổi","That's mainly because… / As a result, …"]
 ],
 reason:[
  ["Nêu nguyên nhân chính","The main reason is that… / I think it's largely because…"],
  ["Phát triển nguyên nhân","What makes this important is… / This means that…"],
  ["Ví dụ hoặc trường hợp đối lập","For instance, … / Whereas in other circumstances…"],
  ["Kết luận (tuỳ chọn)","So that's why… / On the whole, …"]
 ],
 opinion:[
  ["Nêu quan điểm / mức độ","I'd say it's fairly important. / To some extent, I think…"],
  ["Phát triển lý do","That's particularly true when… / The main reason is that…"],
  ["Ví dụ hoặc mặt khác","For example, … / That said, …"],
  ["Chốt quan điểm (tuỳ chọn)","So on the whole, I think…"]
 ],
 future:[
  ["Nêu phản ứng dự kiến","I'll probably… / My first instinct would be to…"],
  ["Điều kiện cụ thể","If that happens, I'll… / If I find…, I'll…"],
  ["Lý do / mục đích","That way, … / I'd do that because…"],
  ["Phương án khác (tuỳ chọn)","If that doesn't work, I might… / Otherwise, I'll…"]
 ],
 likefreq:[
  ["Nêu mức độ yêu thích","I'm quite keen on… / I'm not particularly fond of…"],
  ["Cụ thể hoá sở thích + lý do","In particular, I enjoy… because…"],
  ["Nêu tần suất","I usually… once or twice a… / It depends on…"],
  ["Đối chiếu hoàn cảnh (tuỳ chọn)","If I'm…, I tend to… / Whereas when I'm busy, …"]
 ]
};

/* Expanded alternatives, adapted from Clark §1.2–1.8; conversational variations for other question forms. */
const FRAME_MORE={"description":[["The main thing to know is that…","I'd start by saying that…","One thing I should mention is that…"],["It's also worth noting that…","To give you an idea, …","In particular, …"],["As well as that, …","Something else I'd mention is…","A second feature is…"],["One example would be…","So in practice, …","That's especially noticeable when…"]],"like":[["I'm really into…","I'm quite a big fan of…","I've always been keen on…"],["Especially things like…","What I particularly enjoy is…","I'm especially fond of…"],["I guess that's because…","One reason I'm so keen on it is…","I think it has a lot to do with…"],["I'm also quite partial to…","Apart from that, I'm into…","Another thing I enjoy is…"]],"dislike":[["I'm not much of a fan of…","I'm not really that fond of…","I'm not that into…"],["I really can't stand…","I absolutely loathe… (rất mạnh)","To be more precise, …"],["I guess this is because…","It has a lot to do with…","What puts me off is…"],["Apart from that, …","I'm also not a fan of…","Another downside is…"]],"types":[["There's quite a range of…","You can find all sorts of…","There are several different kinds of…"],["One of the most widespread is…","I'd say the most common would be…","What's distinctive about it is…"],["As well as those, …","You also get things like…","Another form of … is…"],["There are also less common types, such as…","Naturally, you'll also find…","It varies from place to place."]],"wh":[["Most of the time, …","It depends on what I'm doing.","I suppose it varies."],["If I've got time, I'll…","For instance, when …, I…","Typically, I'd…"],["In fact, …","The reason is that…","That way, …"],["If I'm on my own, though, …","In contrast, when …, I…","It tends to be different when…"]],"freq":[["Roughly … times a week.","Every now and then, …","It varies depending on…"],["When I've got a bit of free time, …","If it's a weekday, …","I'm quite likely to…"],["For instance, …","It fits in with…","Partly because…"],["If I've got a lot on, …","On the other hand, …","During holidays, it's more likely that…"]],"yesno":[["I'd say so.","Absolutely, especially…","Not as a rule, no."],["In many ways, …","Particularly when you consider…","For example, …"],["Even so, …","At the same time, …","It does depend on…"],["All things considered, …","For the most part, …","So I'd say…"]],"would":[["I'd be quite keen to…","I might be tempted to…","I'd be open to…"],["If I could, I'd…","If I had the time, I'd…","Were I to…, I'd…"],["It might give me a chance to…","The main attraction would be…","If I did that, I could…"],["I'd also get the opportunity to…","That might mean…","Of course, it would depend on…"]],"conditions":[["It varies quite a bit.","It depends on what I'm doing.","I'd say there are two main situations."],["If I've got time, I'll…","When it comes to…, I…","If I needed to…, I'd…"],["The main reason is…","For instance, …","It would help me to…"],["If the opposite were true, …","At other times, …","It's different if…"]],"past":[["As a child, …","That would have been when…","A few years ago, …"],["I can still remember…","At the time, I was…","I used to… quite a lot."],["One reason for that was…","It turned out that…","In the end, …"],["What stuck with me was…","I look back on it quite fondly.","It made quite an impression on me."]],"experience":[["I have, actually.","Yes, a few times.","Not that I can remember.","No, not yet."],["One occasion that comes to mind is…","It was back when…","I've been meaning to…, but…"],["At the time, …","What stood out was…","As a result, …"],["Ever since then, …","If it happened again, I'd…","Looking back, …"]],"prefer":[["If I had to choose, I'd go for…","I'm more inclined to…","I'd usually opt for…"],["The main thing for me is…","What appeals to me is…","I find it much more…"],["Unlike…, this…","By comparison, …","I'd choose … over … because…"],["It does depend on…","There are exceptions, though.","If …, I'd do the opposite."]],"compare":[["Things have changed quite a bit.","The biggest difference is…","It's quite different nowadays."],["Back then, …","Previously, …","In those days, …"],["These days, …","Now, by contrast, …","That's no longer the case."],["It has a lot to do with…","Part of the reason is…","One thing that's changed is…"]],"reason":[["I'd put it down to…","There are a couple of reasons.","One factor is…"],["That's partly due to…","Especially when you consider…","What happens is…"],["Take …, for instance.","A good example would be…","In a situation like that, …"],["That's what makes the difference.","So in that sense, …","That's why I'd say…"]],"opinion":[["Personally, I think…","For me, …","I'd argue that…"],["One reason I feel that way is…","Especially when you consider…","It matters because…"],["Take …, for example.","Even so, …","Having said that, …"],["Overall, …","On balance, …","So in most cases, …"]],"future":[["I'd be inclined to…","The first thing I'd do is…","I'd most likely…"],["If I come across…, I'll…","When that happens, …","It would depend on…"],["The idea would be to…","That should help…","The reason I'd do that is…"],["Failing that, …","If that wasn't possible, …","Another option would be…"]],"likefreq":[["I'm really into…","I'm quite a fan of…","I'm not much of a fan of…"],["Especially …","To be more specific, …","What I particularly enjoy is…"],["On average, …","Every now and then, …","A couple of times a week."],["If I've got time, …","On weekdays, though, …","It varies depending on…"]]};
for(const [type,rows] of Object.entries(FRAME_MORE)) rows.forEach((options,i)=>{const row=ANSWER_FRAMES[type]?.[i];if(row)row[1]+=' / '+options.join(' / ');});
