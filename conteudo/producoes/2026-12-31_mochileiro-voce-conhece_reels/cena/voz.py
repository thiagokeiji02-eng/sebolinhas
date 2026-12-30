# voz acelerada 1,25x, com respiro depois de "Tarde demais" (0,6 s) e de "nesta ordem" (1,2 s)
import subprocess,numpy as np,sys,wave
SR=48000;x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-af','rubberband=tempo=1.25:transients=mixed:detector=compound:pitchq=quality','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float)
def corte(a,b):  # ponto mais silencioso entre a e b
    n=int(.04*SR);i=np.arange(int(a*SR),int(b*SR),240);e=[np.abs(x[k-n//2:k+n//2]).mean() for k in i];return i[int(np.argmin(e))],min(e)
c1,e1=corte(43.6,44.2);c2,e2=corte(68.1,68.6);print(c1/SR,e1,c2/SR,e2)
z=lambda d:np.zeros(int(d*SR));p=np.concatenate([z(.3),x[:c1],z(.6),x[c1:c2],z(1.2),x[c2:]]);p=np.concatenate([p,z(5)])[:int(78.4*SR)]
with wave.open(sys.argv[2],'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(p,-1,1)*32767).astype('<i2').tobytes())
