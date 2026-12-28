'use strict';
// A second transcription route, from the actual saved recording, with inference on-device.
let p1AsrWorker=null;
async function p1TranscribeRecording(audio){
 const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 if(!Offline||!window.Worker)throw Error('Trình duyệt không hỗ trợ nhận dạng tại chỗ.');
 const off=new Offline(1,Math.ceil(audio.duration*16000),16000);
 const src=off.createBufferSource();src.buffer=audio;src.connect(off.destination);src.start();
 const mono=(await off.startRendering()).getChannelData(0);
 if(mono.length<16000)throw Error('Bản ghi quá ngắn.');
 if(!p1AsrWorker)p1AsrWorker=new Worker(new URL('./assets/part1-asr-worker.js?v=1',document.baseURI),{type:'module'});
 const worker=p1AsrWorker;
 q('status').textContent='Đang nhận dạng lại bản ghi bằng Whisper · lần đầu có thể cần tải mô hình…';
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>fail('Nhận dạng quá thời gian; thử lại sau.'),180000);
  function cleanup(){clearTimeout(timeout);worker.removeEventListener('message',onMessage);worker.removeEventListener('error',onError);}
  function fail(message){cleanup();worker.terminate();if(p1AsrWorker===worker)p1AsrWorker=null;reject(Error(message));}
  function onError(){fail('Không tải được mô hình nhận dạng trên trình duyệt này.');}
  function onMessage(e){const d=e.data||{};if(d.type==='progress'){q('status').textContent=d.text;return;}if(d.type==='error'){fail(d.message||'Không nhận dạng được audio.');return;}if(d.type==='result'){cleanup();resolve(typeof d.text==='string'?d.text.trim():'');}}
  worker.addEventListener('message',onMessage);worker.addEventListener('error',onError);
  worker.postMessage({samples:mono},[mono.buffer]);
 });
}
