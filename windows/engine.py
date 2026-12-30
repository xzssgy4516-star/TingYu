from pathlib import Path
import os,sys,time,hashlib,json,threading,gc
root=Path(__file__).resolve().parent
os.environ.update(HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',HF_HOME=str(root/'hf'),NUMBA_CACHE_DIR=str(root/'jit'),TOKENIZERS_PARALLELISM='false',HF_HUB_DISABLE_TELEMETRY='1')
roles=[
 ('Serena','温暖、清晰的成年女声，像在耳边讲故事。'),
 ('Ryan','沉稳内敛的男声，语气平实。'),
 ('Vivian','年轻女孩，声音明亮自然，口语化。'),
 ('Aiden','清亮的少年男声，真诚率性。'),
 ('Serena','慈祥的年长女性，语速略慢，声音低柔。'),
 ('Uncle_Fu','慈祥的爷爷，保留自然的气息和停顿。'),
 ('Ono_Anna','小女孩的声音，天真、清脆、活泼。'),
 ('Aiden','稚气的小男孩，声音轻快，音调稍高。'),
 ('Vivian','成熟知性的女主播，谈话感强，不要播音腔。'),
 ('Uncle_Fu','低沉浑厚的男声，纪录片解说，张弛有度。'),
 ('Sohee','轻柔贴近的女声，娓娓道来。'),
 ('Dylan','西南口音，轻松随和的年轻男声。'),
 ('Eric','爽朗的北方男声，日常聊天的口吻。')]
moods={
 '自然':'自然地说话，按语义重读，句尾收住。',
 '讲述':'像有声小说旁白，有画面感，语调随情节自然起伏，留出悬念。',
 '焦急':'非常着急，气息急促，声音提高，像在远处喊人，重读关键词！',
 '惊喜':'意外又惊喜，声音突然明亮，忍不住笑出声来！',
 '释然':'终于松了一口气，先带一点颤音，随后带着笑意，声音渐渐放轻。',
 '温柔':'非常温柔，含着笑意，像在安慰亲人，语速放缓。',
 '难过':'难过得快哭了，努力克制哽咽，尾音微微颤抖。',
 '生气':'压抑着怒气，语气严厉，咬字有力，短促坚定。',
 '低语':'压低音量，神秘地耳语，生怕被人听见。',
 '紧张':'害怕，紧张，屏住呼吸，小心翼翼地说话。',
 '开心':'发自内心的开心，带着笑声，轻快活泼。',
 '坚定':'冷静而坚定，重音清楚，干脆有力。',
 '疑惑':'迟疑、不太相信，疑问处语调上扬。'}
demo=[
(0,'讲述','末班船已经靠岸。码头上，只剩下一盏灯。'),
(2,'焦急','等等！先别开船！我爷爷还没下来呢！'),
(1,'坚定','姑娘，你往身后看。'),
(5,'温柔','傻丫头，爷爷在这儿呢。'),
(2,'释然','爷爷……你可吓死我了。我还以为，你又不回来了。'),
(5,'温柔','这回不走了。咱们，回家。')]
def note(*a):print(time.strftime('%H:%M:%S'),*a,flush=True)
lock=threading.Lock()
model=None
last=0
def start():
 global model
 if model is not None:return
 note('Loading...')
 import torch
 from faster_qwen3_tts import FasterQwen3TTS
 if not torch.cuda.is_available():raise RuntimeError('CUDA 未就绪')
 torch.set_num_threads(4)
 note(torch.cuda.get_device_name(),torch.cuda.mem_get_info())
 model=FasterQwen3TTS.from_pretrained(str(root/'model'),device='cuda',max_seq_len=1024,dtype=torch.bfloat16,attn_implementation='sdpa',local_files_only=True)
 note('Ready',torch.cuda.mem_get_info())
def unload():
 global model
 if model is not None and time.time()-last>150 and lock.acquire(False):
  try:
   if time.time()-last>150:
    import torch
    model=None;gc.collect();torch.cuda.empty_cache();note('已释放模型')
  finally:lock.release()
def stretch(x,rate):
 import numpy as np
 if abs(rate-1)<.002 or len(x)<2400:return x
 # Waveform similarity overlap-add. 40 ms frames with 20 ms overlap.
 h=480; n=int(len(x)/rate);y=np.zeros(n+2*h,np.float32);y[:2*h]=x[:2*h]
 win=np.sin(np.linspace(0,np.pi/2,h))**2
 for dest in range(h,n,h):
  pos=int(dest*rate)
  lo=max(0,pos-216);hi=min(len(x)-2*h,pos+216)
  if hi<=lo:break
  ref=y[dest:dest+h];seg=x[lo:hi+h]
  sim=np.correlate(seg,ref,'valid')
  power=np.r_[0.,np.cumsum(seg.astype(float)**2)]
  j=lo+np.argmax(sim/np.sqrt(1e-6+power[h:]-power[:-h]))
  y[dest:dest+h]=ref*(1-win)+x[j:j+h]*win
  y[dest+h:dest+2*h]=x[j+h:j+2*h]
 return y[:n]
def say(n,emotion,text,guide='',speed=1,pitch=1,take=0):
 global last,model
 assert 0<=n<len(roles) and 0<len(text)<=500 and emotion in moods
 with lock:
  import numpy as np
  tic=time.time()
  s,d=roles[n];prompt='用中文。'+d+moods[emotion]+guide.strip()[:100]
  key=hashlib.sha256(json.dumps(['v2',s,prompt,text,take],ensure_ascii=False).encode()).hexdigest()
  cache=root/'cache';cache.mkdir(exist_ok=True);dest=cache/(key+'.pcm')
  if not dest.exists():
   start()
   import torch
   torch.manual_seed(int(key[:8],16))
   with torch.inference_mode():
    wav,sr=model.generate_custom_voice(text=text,language='Chinese',speaker=s,instruct=prompt,non_streaming_mode=True,
        max_new_tokens=min(780,max(96,36+len(text)*7)),temperature=.8,top_p=.95,repetition_penalty=1.06)
   a=np.asarray(wav[0],dtype=np.float32).reshape(-1)
   assert sr==24000 and len(a)>1000 and np.isfinite(a).all() and np.max(abs(a))>.001
   idx=np.flatnonzero(abs(a)>.004);a=a[max(0,idx[0]-1100):idx[-1]+2300]
   a=a*min(5,.90/np.max(abs(a)),.145/(np.sqrt(np.mean(a*a))+.0001))
   a[:200]*=np.linspace(0,1,200);a[-300:]*=np.linspace(1,0,300)
   tmp=dest.with_suffix('.tmp');tmp.write_bytes(np.int16(a*32767).tobytes());tmp.replace(dest)
   note(n,emotion,len(text),'chars',round(len(a)/24000,2),'sec in',round(time.time()-tic,2),'sec')
   last=time.time()
   files=list(cache.glob('*.pcm'))
   if len(files)>1800:
    for f in sorted(files,key=lambda f:f.stat().st_mtime)[:-1600]:f.unlink(missing_ok=True)
  raw=dest.read_bytes()
  if speed==pitch==1:return raw
  a=np.frombuffer(raw,'<i2').astype(np.float32)/32768
  if abs(pitch-1)>.002:
   from scipy.signal import resample_poly
   a=resample_poly(a,1000,round(pitch*1000))
  a=stretch(a,speed/pitch)
  return (np.clip(a,-1,1)*32767).astype('<i2').tobytes()
def encode(pcm):
 import lameenc
 e=lameenc.Encoder();e.set_bit_rate(112);e.set_in_sample_rate(24000);e.set_channels(1);e.set_quality(2)
 return e.encode(pcm)+e.flush()
