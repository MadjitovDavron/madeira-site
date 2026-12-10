// Katalog rasmida ikki tabaqali (yoki keng, 1.5 tabaqali) eshiklar — rasmlarni ko'rib qo'lda belgilangan.
// Model tanlanganda konfigurator va 3D konstruktor "Ikki tabaqali"ni o'zi qo'yadi (mijoz o'zgartirishi mumkin).
window.MADEIRA_DOUBLE = new Set(('E018 E020 E022 ' +
  'P081 P082 P084 P089 P090 P092 P093 P094 P096 P097 P098 P100 P105 P106 P108 P109 P110 P112 P117 P118 P120 ' +
  'P121 P122 P124 P121-2 P122-2 P124-2 P125-2 P126-2 P128-2 P133 P134 P136 P137 P138 P140 ' +
  'P145 P146 P148 P149 P150 P152 P161 P162 P164 P175 P176 P177 P178').split(' '));
// Yuqori qismi arka (yarim doira) shaklidagi eshiklar (P175 — ikki tabaqali, arkali; P176–P178 tepasida to'g'ri framuga bor).
window.MADEIRA_ARCH = new Set('P169 P170 P171 P172 P173 P174 P175'.split(' '));
