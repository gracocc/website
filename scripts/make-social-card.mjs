import sharp from 'sharp';
const artwork = await sharp('public/favicon.png').resize(160,160).png().toBuffer();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#222633"/><path d="M0 0h1200v18H0z" fill="#497eff"/>
<g fill="#fff" font-family="sans-serif"><text x="309" y="328" font-size="108" font-weight="700">GRACOCC</text>
<text x="315" y="389" font-size="32">Universidad Nacional de Trujillo</text></g>
</svg>`;
await sharp(Buffer.from(svg)).composite([{input:artwork,left:107,top:235}]).png({compressionLevel:9,palette:true}).toFile('public/social-card.png');
