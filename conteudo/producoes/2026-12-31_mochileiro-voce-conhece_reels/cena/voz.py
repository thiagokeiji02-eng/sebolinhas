# voz.py gravacao.mp3 ritmo saida.wav : acelera a gravação inteira por igual (PSOLA, preserva o timbre); nenhuma pausa é cortada
import sys,subprocess,wave,numpy as np,parselmouth
SR=44100;arq,r,sai=sys.argv[1],float(sys.argv[2]),sys.argv[3]
x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',arq,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float)
y=parselmouth.praat.call(parselmouth.Sound(x,SR),'Lengthen (overlap-add)',75,600,1/r).values[0]
with wave.open(sai,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes())
print(sai,round(len(x)/SR,1),'->',round(len(y)/SR,1),'s | maior salto',round(np.abs(np.diff(x)).max(),3),round(np.abs(np.diff(y)).max(),3))
