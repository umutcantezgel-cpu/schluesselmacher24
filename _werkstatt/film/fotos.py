import json, os, numpy as np, cv2, onnxruntime as ort, glob
H=os.path.dirname(os.path.abspath(__file__)); W='/home/user/schluesselmacher24/'
k={m['id']:m for m in json.load(open(W+'_werkstatt/social/motive-katalog.json'))}
so=ort.SessionOptions(); so.intra_op_num_threads=1
s=ort.InferenceSession(glob.glob(H+'/hf/hub/models--onnx-community--depth-anything-v2-small/snapshots/*/onnx/model.onnx')[0],so,providers=['CPUExecutionProvider'])
for i in json.load(open(H+'/fotos.json')):
    z=f'{H}/bilder/{i}.jpg'
    if os.path.exists(f'{H}/tiefe/{i}.png'): continue
    b=cv2.imread(W+k[i]['quelle']); h,w=b.shape[:2]
    if w!=1536: b=cv2.resize(b,(1536,round(h*1536/w)),interpolation=cv2.INTER_AREA if w>1536 else cv2.INTER_LANCZOS4)
    cv2.imwrite(z,b,[cv2.IMWRITE_JPEG_QUALITY,93]); h,w=b.shape[:2]
    e=cv2.resize(b,(392,round(h*392/w/14)*14),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)/255
    e=((e-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    d=s.run(None,{s.get_inputs()[0].name:e})[0].squeeze(); lo,hi=np.percentile(d,[1,99]); d=np.clip((d-lo)/(hi-lo+1e-6),0,1)
    d=cv2.resize(d,(576,round(576*h/w)),interpolation=cv2.INTER_CUBIC); d=cv2.dilate(d,np.ones((5,5))); d=cv2.GaussianBlur(d,(0,0),3.2)
    cv2.imwrite(f'{H}/tiefe/{i}.png',(d*255).clip(0,255).astype(np.uint8))
print('FOTOS FERTIG',len(glob.glob(H+'/tiefe/*.png')))
