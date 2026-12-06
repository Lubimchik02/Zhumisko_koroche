# Zhuldyzstar — мектепке дайындық (Reels)

27-секундтық 2D моушн-ролик «ЖұлдыStar» оқу орталығы (Ақтөбе, 5–6 жас) үшін: мектепке дайындықта не үйретеді — оқу, жазу, математика, логика, тіл дамыту, шахмат, ән.

- Дайын видео: [`video/zhuldyzstar.mp4`](video/zhuldyzstar.mp4) — 1080×1920, 30 fps, дыбысымен
- Анимация коды: [Remotion](https://www.remotion.dev) + React, әр сахна — `src/scenes/` ішінде жеке файл
- Музыка мен дыбыс эффектілері: `gen-audio.mjs` (кодпен жасалған, авторлық құқығы бос)

## Қалай жинау керек

```bash
npm install
npx remotion studio                          # браузерде алдын ала қарау
npx remotion render src/index.ts Main out/video.mp4
node gen-audio.mjs                           # out/audio.wav
ffmpeg -i out/video.mp4 -i out/audio.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -shortest video/zhuldyzstar.mp4
```

`remotion.config.ts` рендер үшін орнатылған Chrome-ды пайдаланады (Windows жолы) — басқа компьютерде жолды өзгертіңіз немесе жолды алып тастаңыз.
