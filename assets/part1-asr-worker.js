import {pipeline,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
env.allowLocalModels=false;
env.useBrowserCache=true;
env.backends.onnx.wasm.numThreads=1;
let recognizer;
self.onmessage=async({data})=>{
 try{
  if(!recognizer)recognizer=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny.en',{device:'wasm',dtype:'q8',progress_callback:p=>{if(p.status==='progress'&&Number.isFinite(p.progress))self.postMessage({type:'progress',text:'Đang tải mô hình Whisper · '+Math.round(p.progress)+'% (từng tệp)'});}});
  self.postMessage({type:'progress',text:'Đang nhận dạng nội dung bản ghi trên thiết bị…'});
  const result=await recognizer(data.samples,{chunk_length_s:25,stride_length_s:5,return_timestamps:false});
  const text=typeof result?.text==='string'?result.text.trim():'';
  self.postMessage({type:'result',text});
 }catch(e){self.postMessage({type:'error',message:'Không chạy được Whisper. Kiểm tra kết nối mạng và khả năng hỗ trợ WebAssembly.'});}
};
