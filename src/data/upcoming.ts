// 준비 중인 작품의 불 꺼진 상자. 순서는 docs/queue.md의 대기와 맞춘다. 작품을 싣는 PR에서 그 작품을 뺀다.
// shape는 임시 윤곽(400x500 SVG 조각)이다. 실을 때 src/art/<slug>.astro에 근거 있는 장면을 새로 그린다.
export const upcoming = [
  { title: '1984', author: '조지 오웰', shape: `<path d="M50 290q150-150 300 0-150 150-300 0z"/><circle cx="200" cy="290" r="50" fill="#1B2230"/><circle cx="200" cy="290" r="22"/>` },
  { title: '변신', author: '프란츠 카프카', shape: `<ellipse cx="200" cy="300" rx="62" ry="100"/><circle cx="200" cy="190" r="30"/><path d="M140 250L70 210M138 300H60M144 350L76 400M260 250l70-40M262 300h78M256 350l68 50M190 164l-34-50M210 164l34-50" fill="none" stroke="#39435A" stroke-width="10"/>` },
  { title: '라쇼몽', author: '구로사와 아키라', shape: `<path d="M30 190q170-10 170-60 0 50 170 60l-24 34H54zM86 224h26v240H86zM186 224h26v240h-26zM288 224h26v240h-26z"/>` },
  { title: '어둠의 심연', author: '조지프 콘래드', shape: `<path d="M0 330q100-24 200 0t200 0V500H0zM110 320h190l-24 34H140zM170 280h70v40h-70zM196 220h16v60h-16z"/>` },
  { title: '한중록', author: '혜경궁 홍씨', shape: `<path d="M80 210h240v26H80zM96 236h208v160H96zM104 396h30v44h-30zM266 396h30v44h-30z"/>` },
  { title: '이방인', author: '알베르 카뮈', shape: `<circle cx="200" cy="190" r="74"/><path d="M0 340H400V500H0z"/>` },
  { title: '오이디푸스 왕', author: '소포클레스', shape: `<path d="M180 500L190 330 60 160 96 140 200 280 304 140 340 160 210 330 220 500z"/>` },
  { title: '햄릿', author: '윌리엄 셰익스피어', shape: `<path d="M60 460V220h30v26h26v-26h30v26h40V130h30v24h28v-24h30v24h28v-24h30v330z"/>` },
  { title: '기생충', author: '봉준호', shape: `<path d="M50 460V400h60V340h60V280h60V220h60V160h70V460z"/>` },
  { title: '춘향전', author: '작자 미상', shape: `<path d="M120 60V350M280 60V350" stroke="#39435A" stroke-width="8"/><path d="M106 350h188v18H106zM60 40h280v20H60z"/>` },
];
