// 준비 중인 작품의 불 꺼진 상자. 순서는 docs/queue.md의 대기와 맞춘다. 작품을 싣는 PR에서 그 작품을 뺀다.
// shape는 임시 윤곽(400x500 SVG 조각)이다. 실을 때 src/art/<slug>.astro에 근거 있는 장면을 새로 그린다.
export const upcoming = [
  { title: '한중록', author: '혜경궁 홍씨', shape: `<path d="M80 210h240v26H80zM96 236h208v160H96zM104 396h30v44h-30zM266 396h30v44h-30z"/>` },
  { title: '이방인', author: '알베르 카뮈', shape: `<circle cx="200" cy="190" r="74"/><path d="M0 340H400V500H0z"/>` },
  { title: '오이디푸스 왕', author: '소포클레스', shape: `<path d="M180 500L190 330 60 160 96 140 200 280 304 140 340 160 210 330 220 500z"/>` },
  { title: '햄릿', author: '윌리엄 셰익스피어', shape: `<path d="M60 460V220h30v26h26v-26h30v26h40V130h30v24h28v-24h30v24h28v-24h30v330z"/>` },
  { title: '기생충', author: '봉준호', shape: `<path d="M50 460V400h60V340h60V280h60V220h60V160h70V460z"/>` },
  { title: '춘향전', author: '작자 미상', shape: `<path d="M120 60V350M280 60V350" stroke="#39435A" stroke-width="8"/><path d="M106 350h188v18H106zM60 40h280v20H60z"/>` },
];
