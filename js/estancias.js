'use strict';
/* ===== Estancias: salas amplias repartidas por zonas y segundos pisos con escalera ===== */

/* ---- conjuntos de muebles: siempre alineados y con su alfombra ---- */
const Rg = (x, y, w, h, c, q, e, k) => ['alfor', x, y, { over: 1, w, h, c, q, e, k }], Rr = (x, y, w, h, c, q) => ['rrug', x, y, { over: 1, w, h, c, q }], Rf = (x, y, w, h, c) => ['frug', x, y, { over: 1, w, h, c }];
const Pa = (t, x, o) => [t, x, (o && o.y) || 1, { over: 1, ...o, y: (o && o.y) || 1 }];
const dorm = (x, y, o, r = ['#f4e8d4', '#d8bc98']) => [Rg(x, y + 1, 5, 3, ...r), ['nightstand', x, y], ['camag', x + 1, y, o], ...(o.n1 ? [] : [['nightstand', x + 4, y]])]; // n1: una sola mesilla, para no tapar la ventana
const comer = (x, y, o, r = ['#dcecd8', '#8cc0a0'], c = '#8cc4a4') => [Rg(x, y - 1, 5, 4, ...r), ['chairs', x, y, { c }], ['chairs', x, y + 1, { c }], ['comed', x + 1, y, o], ['chairs', x + 4, y, { c, f: 1 }], ['chairs', x + 4, y + 1, { c, f: 1 }]];
const salon = (x, y, c, a, r = ['#f6e8d0', '#d8b48c'], k) => [Rr(x, y, 7, 5, ...r), ['sofal', x, y + 1, { c }], ['mredo', x + 2, y + 1, { c: a, k }], ['armch', x + 5, y + 1, { c: a, f: 1 }], ['sofab', x + 2, y + 4, { c }], ['flamp', x + 5, y + 4]];
const coc = (x, c, m = 'cal', q) => [['nevera', x, 3, { c }], ['encim', x + 1, 3, { v: 1, m }], ['fogon', x + 3, 3, { q }], ['encim', x + 5, 3, { v: 0, m }]];
const bano = (x, y, m) => [Rr(x, y, 5, 3, '#eef4fa', '#b8cce4'), ['banera', x + 1, y + 1]];

/* ---- plantas: w×h por dentro, ex = columna de la puerta, es = escalera, ch = cofre ---- */
const EST = {
  house: { w: 17, h: 14, ex: 9, es: 8, ch: [4, 5], S: { f: '#a9693f', k: 'board', w: ['#fbeedd', '#eed8c0'], z: '#b87650', suelo: 'tabla' }, L: [
    ...dorm(1, 3, { n1: 1 }), Pa('cuadg', 2.5, { y: .55, v: 0 }), Pa('cortn', 5), ['tabiq', 7, 3, { n: 3 }], ...coc(11, '#a4dcc2'), Pa('cortn', 12), Pa('cal', 16, { y: .5 }),
    ['libr', 1, 9], ['ptree', 11, 16], ['libr', 5, 9], ...salon(1, 11, '#e8b84c', '#2f7468'), ['pshelf', 1, 16],
    ...comer(12, 7, {}, ['#f4e8d4', '#d8bc98']), Rf(8, 14, 3, 3, '#fbdfe6'), Rg(12, 12, 6, 4, '#b8dcc4', '#6cac8c'), ['comod', 13, 12, { v: 1 }], ['obook', 13, 14, { over: 1 }], ['cojin', 15, 13, { c: '#f0a0b8' }], ['cojin', 16, 14, { c: '#7ed0b4' }], ['cat', 14, 14], ['pstand', 17, 12]] },
  house_2: { w: 15, h: 10, es: 6, S: { f: '#a9693f', k: 'libros', w: ['#8a5236', '#6e4030', '#d8ccc0'], z: '#8a5a40', suelo: 'tabla', zones: [[10, 3, 6, 10, 'baldo']] }, L: [
    ['escrit', 1, 3], ['stool', 2, 4], Pa('cortn', 4, { c: '#fff4e4', k: '#f0b0b8' }), ['tabiq', 9, 3, { n: 3 }], ['tabiq', 9, 10, { n: 3 }],
    Rg(1, 6, 7, 5, '#3f7a5c', '#8cc0a0'), ['sofag', 2, 6, { c: '#e8b84c' }], ['mesac', 2, 8, { k: 'libro' }], ['armch', 5, 8, { c: '#8a4a5a', f: 1 }], ['flamp', 1, 8], ['libr', 1, 12], ['libr', 3, 12], ['globe', 5, 12], ['telescope', 7, 12],
    ['lavab', 11, 3], ['wcc', 15, 3], ['pshelf', 13, 3], ...bano(11, 7), ['biomb', 11, 12], ['arcon', 14, 12, { c: '#a8c8e8', m: 'cre' }]] },
  shop: { w: 17, h: 11, ex: 8, es: 15, L: [
    Pa('cal', 1.4), Pa('cortn', 3.2, { c: '#e88a5a' }), ['shelf', 7, 2], ['shelf', 9, 2], ['shelf', 11, 2], ['shelf', 13, 2], ['plant', 6, 3], Rg(1, 3, 5, 3, '#e8d0a8', '#c89a6a'), ['counter', 1, 6, { w: 5, shop: 'shop' }],
    ['shelf', 9, 7], ['shelf', 11, 7], ['shelf', 13, 7], ['shelf', 9, 10], ['shelf', 11, 10], ['shelf', 13, 10], ['veg', 1, 9], ['veg', 3, 9], ['cakes', 1, 12], ['basket', 3, 12], ['pshelf', 4, 12], ['mannequin', 17, 6, { c: '#e58aa0' }], ['crate', 17, 9], ['sack', 17, 10], ['barrel', 17, 13], Rr(7, 11, 3, 2, '#fbf0d2', '#d8a04a'), ['cat', 12, 12, { c: '#8a8494' }]] },
  shop_2: { w: 14, h: 10, es: 7, S: { f: '#c08a5a', k: 'flores', w: ['#fdeee0', '#f4dcc8', '#f0a0a8'], z: '#c88a6a', suelo: 'tabla', wood: ['#e4b48a', '#dcaa80', '#bc8a64'] }, L: [
    ...dorm(1, 3, { n1: 1, c: '#fdeef2', e: '#f0a0b0' }, ['#f8dce0', '#e8a0ac']), Pa('tapiz', 2.5, { y: .55, c: '#f0b8b0' }), Pa('cortn', 5, { c: '#f0a0a8' }), ['nevera', 10, 3, { c: '#f8c0c8' }], ['fogon', 11, 3, { c: '#d8c8c4' }], ['encim', 13, 3, { v: 3, m: 'cre' }], Pa('cortn', 13, { c: '#f0a0a8' }),
    ...salon(1, 8, '#f4b0bc', '#5aa890', ['#fbe8e0', '#e8a8a8'], 'te'), ...comer(9, 8, { k: 'tarta', e: '#e8a0ac' }, ['#dff0e0', '#8cc4a4'], '#f0a0b0'), ['comod', 13, 12, { v: 0, m: 'cre' }]] },
  smith: { w: 16, h: 11, ex: 8, S: { f: '#6c5f6c', k: 'stone', w: ['#a79ba4', '#978b96'], z: '#7c6a70', suelo: 'tabla', zones: [[9, 3, 8, 11, 'flag'], [1, 3, 4, 1, 'flag']] }, L: [
    ['stove', 1, 2], Pa('rack', 4.5), ['shelf', 7, 2], Pa('rack', 11), ['logs', 4, 3], ['armor', 9, 3], ['keg', 13, 3], ['barrel', 15, 3], ['barrel', 16, 3], ['counter', 4, 6, { w: 4, shop: 'smith' }], ['wbench', 1, 6],
    ['furnace', 15, 6], ['coal', 16, 6], ['anvil', 13, 7], ['bucket', 14, 7], ['ingots', 16, 8], ['grind', 16, 10], ['wbench', 13, 11], ['crate', 15, 13], ['crate', 16, 13], Rr(7, 8, 3, 3, '#b06a50', '#e0b070'),
    Rg(1, 10, 5, 3, '#8a4a44', '#d89a6a'), ['chairs', 1, 11, { c: '#a8584a' }], ['itable', 2, 11, { c: '#c8a08a' }], ['chairs', 4, 11, { c: '#a8584a', f: 1 }], ['cat', 3, 13, { c: '#4a4456' }]] },
  inn: { w: 18, h: 12, ex: 9, es: 9, S: { f: '#7c444c', k: 'arcos', w: ['#fbe8cc', '#f0d4ac', '#8a5648'], z: '#8a4e44', suelo: 'tabla', wood: ['#b87858', '#ac6c50', '#8a5240'], zones: [[1, 3, 7, 3, 'octo']] }, L: [
    ...coc(1, '#f0e0d0', 'cal', '#c8503f'), ['counter', 2, 6, { w: 5, shop: 'inn' }], ['stool', 3, 7], ['stool', 5, 7], ['shelf', 11, 2], ['chimen', 14, 3, { v: 1 }], ['logs', 17, 3], ['gclock', 18, 3],
    Rr(12, 5, 7, 4, '#e8c8a0', '#b06a58'), ['armch', 13, 6, { c: '#a8485a' }], ['mesac', 14, 6, { k: 'te' }], ['armch', 16, 6, { c: '#a8485a', f: 1 }],
    ...comer(2, 10, { e: '#d8848c', k: 'vela' }, ['#6a9a78', '#b8d8b0'], '#d8707a'), ...comer(12, 10, { e: '#6a8fc4', k: 'vela' }, ['#5a80b8', '#b8d0e8'], '#6a8fc4'), ['keg', 1, 14], ['plant', 18, 14], ['pstand', 18, 9], ['cat', 8, 12, { c: '#fbf0e0' }]] },
  inn_2: { w: 17, h: 11, es: 8, S: { f: '#7c444c', k: 'arcos', w: ['#fbe8cc', '#f0d4ac', '#8a5648'], z: '#8a4e44', suelo: 'tabla', wood: ['#b87858', '#ac6c50', '#8a5240'] }, L: [
    ...dorm(1, 3, { m: 'osc', c: '#a8c4e8', e: '#fff', k: 'lisa' }, ['#5a80b8', '#b8d0e8']), Pa('cuadg', 2.5, { y: .55, v: 2 }), ['tabiq', 6, 3, { n: 4, m: 'osc' }], ['tabiq', 11, 3, { n: 4, m: 'osc' }], ...dorm(12, 3, { m: 'osc', c: '#f0a8b0', e: '#fff', k: 'lisa' }, ['#c86a78', '#f0c8c0']), Pa('cuadg', 13.5, { y: .55, v: 0 }),
    ...dorm(1, 10, { m: 'osc', c: '#a8d8b8', e: '#fff', k: 'lisa' }, ['#6a9a78', '#b8d8b0']).slice(0, 3), ['tabiq', 6, 10, { n: 4, m: 'osc' }], ['tabiq', 11, 10, { n: 4, m: 'osc' }], ...dorm(12, 10, { m: 'osc', c: '#f0d890', e: '#fff', k: 'lisa' }, ['#c89a4a', '#f4dca0']), Rg(8, 6, 2, 6, '#a8485a', '#f0c8a0'), ['comod', 8, 13, { v: 1 }], ['pstand', 7, 13], ['pstand', 10, 13]] },
  tower: { w: 15, h: 11, ex: 8, es: 7, S: { f: '#6a4674', k: 'arcos', w: ['#e0ccdc', '#c8b0c8', '#4e3450'], z: '#5a3c58', suelo: 'espiga', wood: ['#6e5470', '#644a66', '#4a344e'] }, L: [
    ['libr', 1, 3, { v: 1, m: 'mor' }], ['libr', 3, 3, { m: 'mor' }], Pa('vitral', 5.4), Pa('vitral', 9.4), ['escrit', 10, 3, { m: 'mor', c: '#8a6ad0', q: '#c89af0' }], ['stool', 11, 4], ['crystals', 14, 3, { c: '#f0a0d0' }],
    ['magic', 2, 6, { over: 1 }], ['cauldron', 4, 8], ['lectern', 1, 7], ['skull', 1, 9], ['candles', 6, 10], Rg(9, 7, 6, 5, '#4a3f88', '#e0b858', '#e0b858', 'luna'), ['mredo', 10, 8, { m: 'mor', c: '#5a3a9a', q: '#c89af0' }], ['armch', 9, 9, { c: '#7a58b0' }], ['armch', 13, 9, { c: '#7a58b0', f: 1 }],
    ['frog', 5, 13], ['ptree', 1, 13, { c: '#b088e0', q: '#5a3f8a' }], ['arcon', 3, 13, { c: '#8a5ac0', m: 'mor' }], ['candel', 15, 12], ['bola', 13, 12, { c: '#b88af0' }]] },
  tower_2: { w: 13, h: 10, es: 7, S: { f: '#6a4674', k: 'arcos', w: ['#e0ccdc', '#c8b0c8', '#4e3450'], z: '#5a3c58', suelo: 'espiga', wood: ['#6e5470', '#644a66', '#4a344e'] }, L: [
    ['magic', 1, 4, { over: 1 }], ['nightstand', 1, 3], ['camag', 2, 3, { k: 'bruja', c: '#8a7ad0', e: '#e0c060', q: '#e8e0ff' }], ['bola', 5, 3], Pa('vitral', 6), Pa('vitral', 9), ['tocad', 10, 3, { m: 'mor' }], ['candel', 12, 3], ['skull', 13, 3],
    Rg(1, 9, 6, 4, '#4a3f88', '#e0b858', '#e0b858', 'luna'), ['sofag', 2, 9, { c: '#5a4a9a', q: '#e0b858' }], ['mesac', 2, 11, { m: 'mor', c: '#6a5ab8', q: '#c89af0' }], ['armch', 5, 11, { c: '#5a4a9a', f: 1 }], ['candel', 1, 11],
    ['libr', 9, 7, { m: 'mor' }], ['libr', 11, 7, { v: 1, m: 'mor' }], Rr(9, 9, 5, 3, '#6a5a9a', '#c8a8e8'), ['lectern', 10, 11], ['frog', 9, 12], ['crystals', 13, 12, { c: '#c890f4' }]] },
  faro: { w: 13, h: 10, ex: 7, S: { f: '#d9cdca', k: 'lattice', w: ['#e4eef2', '#c6dae2'], z: '#7fa8bc', suelo: 'tabla', wood: ['#e4c098', '#dcb48c', '#c09870'] }, L: [
    ...dorm(1, 3, { c: '#dcecf8', e: '#6a9ac8', k: 'lisa' }, ['#cfe0ec', '#7fa8bc']), Pa('buoy', 3, { y: .5 }), ['shelf', 6, 2], ['telescope', 8, 3], Pa('cortn', 8, { c: '#6a9ac8' }), ['fogon', 10, 3, { q: '#4a86b8' }], ['encim', 12, 3, { v: 1, m: 'cre' }], Pa('cortn', 12, { c: '#6a9ac8' }),
    ...comer(8, 7, { e: '#7fa8bc' }, ['#f4ead8', '#7fa8bc'], '#6a9ac8'), ['shipb', 1, 7], Rr(1, 8, 6, 4, '#f4ead8', '#7fa8bc'), ['sofal', 1, 9, { c: '#5f8fb8' }], ['mesac', 3, 9, { k: 'libro' }], ['flamp', 6, 9], ['pshelf', 1, 12], ['barrel', 13, 12], ['rope', 12, 12], ['cat', 5, 11, { c: '#fbf0e0' }]] },
  ccafe: { w: 16, h: 11, ex: 8, S: { suelo: 'damero', fl: 'damero', tile: ['#f8e8dc', '#e4a088', '#c07a68'] }, L: [
    ...coc(1, '#f0a890', 'cre', '#c8503f'), ['mostr', 2, 5, { w: 5, sh: 'cafe' }], ['stool', 3, 6], ['stool', 5, 6], Pa('cortn', 9, { c: '#e0806a', k: '#fff0e0' }), ['cakes', 11, 3], ['encim', 13, 3, { v: 3, m: 'cal' }], Pa('cortn', 13, { c: '#e0806a', k: '#fff0e0' }), ['ptree', 16, 3],
    ...[[9, 7], [13, 7], [9, 11], [13, 11]].flatMap(([x, y], i) => [['chairs', x, y, { c: '#e08a6a' }], ['rtable', x + 1, y, { k: 'te', c: '#c86a5a' }], ['chairs', x + 3, y, { c: '#e08a6a', f: 1 }]]),
    Rr(1, 9, 6, 4, '#fbe8d8', '#e0806a'), ['sofal', 1, 10, { c: '#e08a6a' }], ['mesac', 3, 10], ['armch', 5, 10, { c: '#e08a6a', f: 1 }], ['pshelf', 1, 13], ['cat', 4, 13, { c: '#8a8494' }]] },
  cbib: { w: 18, h: 12, ex: 9, es: 16, S: { k: 'libros', w: ['#7a4a34', '#5e382c', '#d0c4b8'], suelo: 'tabla', wood: ['#a86a4a', '#9c6044', '#784634'] }, L: [
    ['mostr', 2, 5, { w: 4, sh: 'libros' }], ['pilal', 1, 3], ['globe', 6, 3], ['chimen', 10, 3], Rg(8, 4, 7, 3, '#3f7a5c', '#8cc0a0'), ['armch', 9, 5, { c: '#3f8a7a' }], ['mesac', 11, 5, { k: 'libro' }], ['armch', 13, 5, { c: '#3f8a7a', f: 1 }], ['flamp', 8, 3], ['pstand', 14, 3],
    ['libr', 1, 9], ['libr', 3, 9], ['libr', 5, 9], ['libr', 13, 9], ['libr', 15, 9], ['libr', 17, 9], Rg(1, 11, 6, 4, '#8a5a5a', '#d8a890'), ['chairs', 2, 12, { c: '#4f9a80' }], ['mredo', 3, 12, { k: 'orbe' }], ['chairs', 6, 12, { c: '#4f9a80', f: 1 }], ['ptree', 1, 14],
    Rg(12, 11, 6, 4, '#4a7a5a', '#a8d0a8'), ['escrit', 13, 12], ['stool', 14, 13], ['lectern', 11, 11], ['frog', 12, 14], ['arcad', 18, 14], ['cat', 8, 10, { c: '#4a4456' }]] },
  cbib_2: { w: 15, h: 10, es: 7, S: { f: '#6a4638', k: 'libros', w: ['#7a4a34', '#5e382c', '#d0c4b8'], z: '#6a4030', suelo: 'tabla', wood: ['#a86a4a', '#9c6044', '#784634'] }, L: [
    ['bola', 1, 3], ['escrit', 2, 3, { k: 'mapa' }], ['stool', 3, 4], ['statue', 5, 3], ['statue', 10, 3], ['telescope', 12, 3], ['globe', 14, 3], Pa('cuadg', 12, { v: 1 }),
    Rg(1, 7, 7, 5, '#3f7a68', '#e0b0a0'), ['sofag', 3, 7, { c: '#3f8a7a' }], ['mesac', 3, 10, { c: '#c86a7a' }], ['armch', 1, 9, { c: '#3f8a7a' }], ['armch', 6, 9, { c: '#3f8a7a', f: 1 }], ['libr', 10, 7], ['libr', 12, 7], ['libr', 14, 7], Rr(10, 8, 6, 5, '#e8dcd0', '#a88a9a'), ['mredo', 11, 10], ['chairs', 10, 10, { c: '#4f9a80' }], ['chairs', 14, 10, { c: '#4f9a80', f: 1 }], ['pstand', 1, 12], ['pilal', 8, 12]] },
  cbaz: { w: 16, h: 11, ex: 8, L: [
    ['shelf', 1, 2], ['shelf', 3, 2], ['shelf', 5, 2], ['gclock', 7, 3], ['shelf', 10, 2], ['shelf', 12, 2], ['shelf', 14, 2], ['mostr', 2, 5, { w: 5, sh: 'bazar' }], Rg(9, 6, 7, 5, '#6a5ab0', '#e8c0e8'), ['sofag', 11, 6, { c: '#e08ab0' }], ['mredo', 11, 8, { c: '#5a4aa8', q: '#e8a0e0' }], ['armch', 10, 9, { c: '#5ab0a0' }], ['armch', 14, 9, { c: '#5ab0a0', f: 1 }],
    ['vase', 1, 8], ['mannequin', 3, 8, { c: '#e0a83a' }], ['shipb', 5, 8], ['crystals', 3, 11, { c: '#c890f4' }], ['frog', 5, 11], ['telescope', 16, 12], ['ptree', 1, 13, { c: '#b088e0' }], ['cat', 12, 12, { c: '#fbf0e0' }]] },
  clon: { w: 14, h: 10, ex: 7, L: [
    Pa('buoy', 1.4), Pa('cortn', 3, { c: '#6ab0d8' }), Pa('buoy', 6), Pa('cortn', 8, { c: '#6ab0d8' }), ['barrel', 1, 3], ['barrel', 6, 3], ['pecera', 11, 4, { w: 3, h: 1, g: 'sea' }], ['mostr', 2, 5, { w: 5, sh: 'lonja' }], ['cajas', 1, 8], ['cajas', 4, 8], ['crate', 1, 12], ['crate', 2, 12], ['bucket', 3, 12], ['redes', 10, 8], ['rope', 13, 8], ['barrel', 14, 12], ['barrel', 13, 12], ['mesac', 10, 12], ['stool', 9, 12], ['cat', 5, 10, { c: '#e89a4c' }]] },
  mayt: { w: 16, h: 11, ex: 8, S: { k: 'panel', w: ['#dcead8', '#b4ceb0'], fl: 'diamond' }, L: [
    ['libr', 1, 3, { m: 'cal' }], ['gclock', 6, 3], Pa('banner', 3.6, { c: '#3f8a6a' }), Pa('cuadg', 8, { v: 0 }), Pa('banner', 10.6, { c: '#c8a03a' }), ['libr', 12, 3, { m: 'cal' }], ['libr', 14, 3, { m: 'cal' }], ['globe', 16, 3], ['mostr', 2, 5, { w: 5, sh: 'terr' }], Rg(7, 7, 3, 7, '#3f7a5a', '#a8d0a8'),
    ['seat', 1, 8], ['seat', 3, 8], ['seat', 1, 12], ['seat', 3, 12], Rg(11, 6, 6, 5, '#f0e0c8', '#8cb898'), ['silla', 13, 7, { v: 1, c: '#5aa07a' }], ['escrit', 12, 8, { k: 'mapa', m: 'cal' }], ['silla', 13, 10, { c: '#5aa07a' }], ['statue', 11, 12], ['statue', 16, 12], ['pstand', 13, 13], ['pstand', 14, 13], ['cat', 5, 10, { c: '#e89a4c' }]] },
  cayt: { w: 16, h: 11, ex: 8, S: { k: 'panel', w: ['#d8e0f0', '#acbcdc'] }, L: [
    ['libr', 1, 3], ['gclock', 6, 3], Pa('banner', 3.6, { c: '#3f6ab0' }), Pa('cuadg', 8, { v: 2 }), Pa('banner', 10.6, { c: '#c8485a' }), ['chimen', 13, 3, { c: '#b0b4cc' }], ['mostr', 2, 5, { w: 5, sh: 'huer' }], Rg(7, 7, 3, 7, '#3f5a9a', '#a8b8e0'),
    ...salon(10, 6, '#4a7ab0', '#3f5a9a', ['#e8ecf4', '#7f94c4'], 'te'), ['seat', 1, 8], ['seat', 3, 8], ['seat', 1, 12], ['seat', 3, 12], ['pstand', 1, 10], ['armor', 11, 13], ['ptree', 16, 13]] },
  mdeco: { w: 15, h: 11, ex: 8, S: { suelo: 'tabla', wood: ['#e4b48a', '#dcaa80', '#bc8a64'], k: 'flores', w: ['#fdeee0', '#f8dcd4', '#f0a0b0'] }, L: [
    ['shelf', 1, 2], ['shelf', 3, 2], Pa('cortn', 5.6, { c: '#5ab0a0' }), Pa('cortn', 10.6, { c: '#5ab0a0' }), ['mostr', 2, 5, { w: 5, sh: 'mdeco' }], ['molin', 8, 3], ['farolp', 9, 3], ['comod', 13, 3, { m: 'cre' }], ['ptree', 15, 3],
    ...comer(10, 7, { e: '#e8a0ac' }, ['#dff0e0', '#8cc4a4'], '#f0a0b0'), ['columpio', 1, 9], ['ciervo', 4, 9], ['basket', 1, 12], ['taseta', 3, 12], ['candles', 5, 12], Rr(9, 11, 7, 3, '#fbe8e0', '#e8a8a8'), ['cojin', 10, 12, { c: '#f0a0b8' }], ['sofab', 11, 13, { c: '#5ab0a0' }], ['cojin', 14, 12, { c: '#ffd87a' }], ['cat', 6, 13, { c: '#fbf0e0' }]] },
  cobra: { w: 16, h: 11, ex: 8, L: [
    Pa('rack', 3), Pa('cortn', 6, { c: '#d8953a' }), Pa('wshelf', 9), Pa('cal', 13), ['shelf', 1, 2], ['mostr', 2, 5, { w: 5, sh: 'obra' }], ['wbench', 10, 3], ['wbench', 12, 3], ['logs', 14, 3], ['logs', 15, 3], ['logs', 16, 3], ['cajas', 10, 7, { v: 5 }], ['cajas', 12, 7, { v: 0 }], ['cajas', 14, 7, { v: 5 }], ['cajas', 10, 11, { v: 0 }], ['cajas', 12, 11, { v: 5 }], ['cajas', 14, 11, { v: 0 }],
    ['sack', 1, 8], ['sack', 2, 8], ['sack', 3, 8], ['bucket', 5, 8], Rg(1, 10, 5, 3, '#c8784a', '#f0c890'), ['chairs', 1, 11, { c: '#e0a04a' }], ['itable', 2, 11], ['chairs', 4, 11, { c: '#e0a04a', f: 1 }], ['cat', 5, 13, { c: '#8a8494' }]] },
  cluxe: { w: 15, h: 11, ex: 8, S: { k: 'panel', w: ['#e4ccf0', '#b898d0'] }, L: [
    Pa('cuadg', 2, { v: 2 }), Pa('cuadg', 5, { v: 1 }), Pa('vitral', 9), Pa('vitral', 13), ['mostr', 2, 5, { w: 5, sh: 'cluxe' }], ['espejo', 8, 3], ['busto', 10, 3], ['armor', 12, 3], ['busto', 14, 3], Rg(9, 5, 7, 5, '#6a2f8a', '#e8c060', '#e8c060'), ['pianc', 10, 6, { c: '#3a2a48', q: '#c8486a' }], ['stool', 9, 7], ['gramola', 15, 6],
    ['fuentem', 2, 8], ['cisne', 5, 10], ['mannequin', 1, 12, { c: '#8a5ad0' }], ['lectern', 4, 13], ['acuario', 10, 12], ['bola', 13, 12, { c: '#f0a8e8' }], ['candel', 15, 12]] },
  cinmo: { w: 15, h: 11, ex: 8, L: [
    ['casill', 1, 3], ['casill', 6, 3], Pa('cortn', 3.5, { c: '#2f5f9a' }), Pa('cuadg', 9, { v: 0 }), Pa('cortn', 12, { c: '#2f5f9a' }), ['mostr', 2, 5, { w: 5, sh: 'correo' }], ['gclock', 11, 3], ['casill', 14, 3], ['paquet', 9, 3],
    Rg(1, 8, 6, 4, '#2f5f9a', '#ffd878'), ['silla', 3, 8, { v: 1, c: '#5a80b4' }], ['escrit', 2, 9, { k: 'mapa' }], ['silla', 3, 11, { c: '#5a80b4' }], ['paquet', 11, 7], ['sacoc', 13, 7], ['sacoc', 10, 7], ['paquet', 14, 6], ['sofab', 11, 11, { c: '#5a80b4' }], ['flamp', 14, 11], ['buzcor', 10, 13], ['pstand', 1, 13], ['pstand', 15, 13], ['cat', 10, 9, { c: '#4a4456' }]] },
  /* casas en venta: de la más pequeña a la más grande */
  vc_atico: { w: 12, h: 9, ex: 6, es: 7, ch: [12, 11], S: { k: 'arcos', w: ['#f8e4c4', '#ecd0a8', '#8a5a40'], suelo: 'tabla' }, L: [
    ['fogon', 1, 3, { q: '#c8503f' }], ['encim', 3, 3, { v: 0 }], ['nevera', 5, 3, { c: '#e8c890' }], Pa('cortn', 3, { c: '#c86a4a' }), ['estuf', 10, 3], ['logs', 12, 3], Rr(1, 6, 5, 4, '#f6e2c0', '#8a5ab0'), ['sofal', 1, 7, { c: '#8a5ab0' }], ['mesac', 3, 7, { k: 'te' }], ['flamp', 5, 9], ...comer(8, 7, { e: '#b08ad0' }, ['#e8dcf0', '#a888c8'], '#a888c8'), ['pshelf', 1, 11], ['cat', 4, 10]] },
  vc_atico_2: { w: 11, h: 9, es: 7, S: { f: '#8a5236', k: 'arcos', w: ['#f8e4c4', '#ecd0a8', '#8a5a40'], z: '#8a5a3a', suelo: 'tabla', zones: [[7, 7, 5, 5, 'baldo']] }, L: [
    ...dorm(1, 3, { m: 'cal', c: '#e4d4f4', e: '#8a5ab0' }, ['#e8dcf0', '#a888c8']), Pa('cuadg', 2.5, { y: .55, v: 2 }), ['tabiq', 6, 7, { n: 3 }], ['lavab', 10, 4], ['banera', 8, 8], ['wcc', 11, 11], ['pstand', 7, 11], ['libr', 1, 8], ['comod', 3, 8, { v: 0 }], ['cojin', 2, 10, { c: '#a888c8' }], ['basket', 4, 11]] },
  vc_hiedra: { w: 15, h: 11, ex: 8, es: 9, ch: [13, 13], S: { suelo: 'tabla', wood: ['#d8a878', '#cf9e70', '#b08058'] }, L: [
    ...coc(1, '#a4dcc2', 'cre'), Pa('cortn', 2), Pa('cortn', 6), ['chimen', 12, 3], ['pstand', 15, 3], ...comer(2, 7, {}, ['#e8f4dc', '#5a9a6a'], '#7cc09a'), ...salon(9, 6, '#5aa07a', '#2f7468', ['#eef4dc', '#8cb878'], 'flor'), ['pshelf', 1, 13], ['pshelf', 3, 13], ['ptree', 15, 13], Rf(7, 11, 3, 3, '#f8e0a0')] },
  vc_hiedra_2: { w: 14, h: 10, es: 7, S: { f: '#4a7a5a', k: 'flores', w: ['#f4f6e4', '#dce8cc', '#e8a0a8'], z: '#7a5a3c', suelo: 'tabla', wood: ['#d8a878', '#cf9e70', '#b08058'], zones: [[10, 3, 5, 10, 'baldo']] }, L: [
    ...dorm(1, 3, { n1: 1, c: '#e8f4e0', e: '#5aa07a' }, ['#dcecd0', '#8cb878']), Pa('tapiz', 2.5, { y: .55 }), Pa('cortn', 5), ['tabiq', 9, 3, { n: 3, m: 'men' }], ['tabiq', 9, 10, { n: 3, m: 'men' }], ['lavab', 10, 3, { m: 'men' }], ['wcc', 14, 3], Pa('toall', 12.6, { q: '#8cc4a4' }), ...bano(10, 7), ['pshelf', 13, 12],
    Rg(1, 8, 6, 4, '#8cb898', '#dcecc8'), ['escrit', 2, 8, { m: 'cal' }], ['stool', 3, 9], ['libr', 5, 8, { m: 'cal' }], ['armch', 1, 11, { c: '#5aa07a' }], ['ptree', 6, 12]] },
  vc_canal: { w: 16, h: 11, ex: 8, es: 7, ch: [16, 13], S: { suelo: 'tabla', wood: ['#c89a78', '#bf9070', '#9c7258'] }, L: [
    ['chimen', 3, 3, { c: '#a8b8c8' }], Pa('cortn', 1, { c: '#4a86b8' }), ...coc(10, '#9ccce0', 'cre', '#4a86b8'), Pa('cortn', 11, { c: '#4a86b8' }), Pa('cortn', 15, { c: '#4a86b8' }), ...salon(1, 6, '#4a86b8', '#3f7fa8', ['#e4f0f4', '#7fb0c8']), ...comer(11, 7, { e: '#7fa8bc' }, ['#dcecf4', '#6a9ac0'], '#6a9ac8'), ['acuario', 1, 13], ['shipb', 3, 13], ['telescope', 10, 13], ['ptree', 13, 13], ['cat', 5, 12, { c: '#fbf0e0' }]] },
  vc_canal_2: { w: 15, h: 10, es: 7, S: { f: '#3f7f94', k: 'board', w: ['#e4f2f6', '#c0dce6'], z: '#5a8ca4', suelo: 'tabla', wood: ['#c89a78', '#bf9070', '#9c7258'], bal: ['#e0f0f6', '#cce4ee', '#a4c4d4'], zones: [[1, 3, 5, 10, 'baldo']] }, L: [
    ['lavab', 1, 3], ['wcc', 4, 3], Pa('toall', 3, { q: '#6a9ac8' }), ['tabiq', 6, 3, { n: 3, m: 'cre' }], ['tabiq', 6, 10, { n: 3, m: 'cre' }], ...bano(1, 7), ['pshelf', 1, 12], ['biomb', 4, 12, { c: '#d4e8f4', m: 'cre' }], ...dorm(10, 3, { n1: 1, c: '#d4e8f8', e: '#4a86b8' }, ['#dcecf4', '#6a9ac0']), Pa('cuadg', 11.5, { y: .55, v: 2 }), Pa('cortn', 14, { c: '#4a86b8' }),
    Rg(9, 8, 6, 4, '#3f7fa8', '#b8dcec'), ['sofag', 10, 8, { c: '#4a86b8' }], ['mesac', 10, 10, { k: 'libro' }], ['armch', 13, 10, { c: '#4a86b8', f: 1 }], ['libr', 14, 8], ['comod', 14, 12, { v: 2 }], ['pstand', 8, 12]] },
  vc_torre: { w: 16, h: 11, ex: 8, es: 7, ch: [16, 13], L: [
    ['gclock', 1, 3], ['libr', 2, 3], ['libr', 4, 3], Pa('relcu', 6), ['nevera', 10, 3, { c: '#a89cd0' }], ['fogon', 11, 3, { q: '#6a5aa8' }], ['encim', 13, 3, { v: 1, m: 'mor' }], ['estuf', 16, 3], Pa('cortn', 13, { c: '#6a5aa8' }), Rg(1, 6, 6, 4, '#4a4488', '#b8a8e8'), ['escrit', 2, 7, { q: '#8a9aff' }], ['stool', 3, 8], ['bola', 6, 7, { c: '#8a9aff' }], ['globe', 1, 7],
    ...comer(11, 7, { e: '#8a7ac8' }, ['#dcd4f0', '#8a7ac0'], '#8a7ac0'), ['wbench', 1, 11], ['lectern', 3, 11], ['crystals', 5, 12, { c: '#8a9aff' }], ['gclock', 16, 8], ['gclock', 16, 11], ['telescope', 11, 12], ['ptree', 13, 13]] },
  vc_torre_2: { w: 15, h: 10, es: 7, S: { f: '#4a4478', k: 'panel', w: ['#d0c8ec', '#a89cd4'], z: '#5a4a7a', suelo: 'espiga', wood: ['#7a6a90', '#706086', '#544668'], bal: ['#e4dcf4', '#d4c8ec', '#ac9cd0'], zones: [[11, 3, 5, 10, 'baldo']] }, L: [
    ...dorm(1, 3, { n1: 1, m: 'mor', c: '#c0b4ec', e: '#ffe08a' }, ['#4a4488', '#b8a8e8']), Pa('cortn', 5, { c: '#6a5aa8' }), ['tabiq', 10, 3, { n: 3, m: 'mor' }], ['tabiq', 10, 10, { n: 3, m: 'mor' }], ['lavab', 11, 3], ['wcc', 15, 3], ['pshelf', 13, 3], ...bano(11, 7), ['arcon', 14, 12, { c: '#8a7ac0', m: 'mor' }],
    ...salon(1, 8, '#6a5aa8', '#4a4488', ['#d8d0f0', '#8a7ac0']), ['telescope', 8, 12]] },
  vc_mirador: { w: 20, h: 12, ex: 10, es: 10, ch: [20, 14], S: { k: 'panel', w: ['#fbf0dc', '#e0ccb0'], suelo: 'espiga', fl: 'espiga', wood: ['#a8604c', '#9c5644', '#743c32'] }, L: [
    ...coc(1, '#fbe4d8', 'cre', '#c8505a'), Pa('cortn', 2, { c: '#fff4e4', k: '#f0b0b8' }), Pa('cortn', 6, { c: '#fff4e4', k: '#f0b0b8' }), ['busto', 8, 3], ['busto', 13, 3], ['chimen', 15, 3, { c: '#e4d8d0', m: 'osc' }], ['escrit', 18, 3], Pa('cortn', 18.4, { c: '#4a9a7c' }), Rg(10, 5, 2, 9, '#a8405a', '#f0c8a0'),
    ...comer(2, 6, { k: 'vela', e: '#d88a94' }, ['#f8e0dc', '#d88a94'], '#d8707c'), Rg(13, 6, 8, 5, '#b8dcb8', '#4a9a7c'), ['sofal', 14, 7, { c: '#fbf0e4', q: '#f0b0b8' }], ['comed', 16, 7, { e: '#8cc4a4' }], ['sofal', 20, 7, { c: '#fbf0e4', q: '#f0b0b8', f: 1 }], ['pianc', 14, 12], ['stool', 13, 13], ['ptree', 19, 12],
    ['libr', 1, 11], ['libr', 3, 11], ['libr', 5, 11], Rg(1, 12, 7, 3, '#7a5a8a', '#d8b0c8'), ['armch', 2, 13, { c: '#c8505a' }], ['mesac', 3, 13, { k: 'te' }], ['armch', 5, 13, { c: '#c8505a', f: 1 }], ['cat', 12, 11, { c: '#e89a4c' }]] },
  vc_mirador_2: { w: 18, h: 12, es: 8, S: { f: '#a8405a', k: 'panel', w: ['#fbe4dc', '#e8c0bc'], z: '#b87a50', suelo: 'espiga', wood: ['#a8604c', '#9c5644', '#743c32'], bal: ['#fbf2f0', '#f0e0e0', '#d4b8bc'], zones: [[13, 3, 6, 12, 'baldo']] }, L: [
    ...dorm(1, 3, { n1: 1, c: '#fdf0f0', e: '#e08a98' }, ['#f8e0dc', '#d88a94']), Pa('cuadg', 2.5, { y: .55, v: 0 }), Pa('cortn', 5, { c: '#e08a98', k: '#fff0e8' }), ['tocad', 10, 3], ['tabiq', 12, 3, { n: 4, m: 'cre' }], ['tabiq', 12, 11, { n: 4, m: 'cre' }], ['lavab', 13, 3], ['lavab', 15, 3], ['wcc', 18, 3], ...bano(14, 8), ['biomb', 13, 13], ['pshelf', 16, 14], ['arcon', 14, 6, { c: '#f0a8b0', m: 'cre' }],
    ['arcon', 2, 6, { c: '#e08a98' }], ...salon(1, 9, '#e08a98', '#a8405a', ['#fbe8e0', '#d88a94'], 'te'), ['libr', 9, 9], ['pstand', 11, 9], ['globe', 8, 13], ['gramola', 10, 13], ['telescope', 11, 14]] },
};
const casa2 = id => id.replace(/_2$/, ''), PLANTAS = Object.keys(EST).filter(k => k.endsWith('_2'));
const LAYV = Object.fromEntries(CASAS.map(q => ['vc_' + q.id, LAY['vc_' + q.id]])); // reparto anterior, para saber qué era del jugador
for (const id in EST) { const e = EST[id]; LAY[id] = e.L; ROOMS[id] = { ...ROOMS[id], ...e.S }; if (e.S && !e.S.zones) delete ROOMS[id].zones; if (id.endsWith('_2')) ROOMN[id] = (ROOMN[casa2(id)] || '') + ' (arriba)'; }
for (const q of CASAS) { const e = EST['vc_' + q.id]; q.w = e.w; q.h = e.h; q.ex = e.ex; }

/* museos y escondite: lo que quedaba tapado por otra pieza */
const quita = (id, f) => { if (LAY[id]) LAY[id] = LAY[id].filter(q => !f(q)); };
quita('gmuseum', q => q[0] === 'hplant' && (q[1] === 1 || q[1] === 19) || q[0] === 'ptree' && q[1] === 19 && q[2] === 11); quita('gm_bug', q => q[0] === 'ptree' && q[1] === 2 && q[2] === 4 || q[0] === 'hplant' && q[1] === 8); quita('g_raton', q => q[0] === 'basket' || q[0] === 'iwin');
quita('museum', q => ['banner', 'painting'].includes(q[0]) && [3, 5, 13].includes(q[1])); LAY.gm_fos = LAY.gm_fos.map(q => q[0] === 'dinos' ? [q[0], 7, 8, ...q.slice(3)] : q[0] === 'rug' ? [q[0], 7, 10, { ...q[3], h: 1 }] : q);

/* ---- levantar una sala ---- */
function haz(id, sal) {
  const e = EST[id], up = id.endsWith('_2'), otra = up ? casa2(id) : id + '_2', m = room(id, e.w, e.h, e.S && e.S.fl || ROOMS[id].fl && !ROOMS[id].suelo ? GR.TILE : GR.WOOD); m.name = ROOMN[id];
  if (!up) { m.g[m.i(e.ex, e.h + 3)] = GR.SLAB; m.warps.push({ x: e.ex, y: e.h + 3, to: 'valle', tx: sal.tx, ty: sal.ty }); }
  if (e.es) { const d = EST[otra].es; for (const i of [0, 1]) m.warps.push({ x: e.es + i, y: 3, to: otra, tx: d + i, ty: 4, up: 1 }); m.add({ t: up ? 'escba' : 'escsu', x: e.es, y: 3, fix: 1, over: 1, m: (e.S || {}).k === 'arcos' && /tower/.test(id) ? 'mor' : 'cal', c: { house: '#4c807a', vc_mirador: '#a8405a', inn: '#a8485a', cbib: '#3f7a5c' }[casa2(id)] }); }
  if (e.ch) m.add({ t: 'chest', x: e.ch[0], y: e.ch[1], col: 1, inv: Array(30).fill(null), ...(id === 'house' ? { fix: 0 } : { fix: 1 }) });
  const esc = m.objs.find(o => o.t === 'escsu' || o.t === 'escba'); dressRoom(m); if (esc && !m.objs.includes(esc)) m.add(esc); if (e.ch && id !== 'house' && !m.objs.some(o => o.t === 'chest')) m.add({ t: 'chest', x: e.ch[0], y: e.ch[1], fix: 1, col: 1, inv: Array(30).fill(null) }); return m;
}
const dressE = dressRoom; dressRoom = function (m) { const esc = m.objs.find(o => o.t === 'escsu' || o.t === 'escba'); dressE(m); if (esc && !m.objs.includes(esc)) m.add(esc); };
const interE = interiors; interiors = function () { const Q = interE(); for (const id in EST) Q[id] = haz(id, Q[id] && Q[id].warps.find(w => w.to === 'valle')); return Q; };
/* las puertas del valle llevan a la entrada nueva */
function puertas(v) { if (v) for (const w of v.warps) { const e = EST[w.to]; if (e) { w.tx = e.ex; w.ty = e.h + 2; } } }

/* ---- hueco libre más cercano ---- */
function hueco(m, x, y, w = 1, h = 1) {
  const paso = (a, b) => m.warps.some(q => Math.abs(q.x - a) < 1 && (b - q.y === 1 || q.y - b === 1)); let r = null, bd = 1e9;
  for (let b = 3; b < m.h - 2; b++) for (let a = 1; a < m.w - 1; a++) { const d = Math.hypot(a - x, b - y); if (d >= bd || !m.free(a, b, w, h)) continue; let ok = 1; if (w * h > 1 || d) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (paso(a + i, b + j)) ok = 0; if (ok) { bd = d; r = [a, b]; } } return r;
}
const goMapE = goMap; goMap = function (id, x, y) {
  if (typeof id === 'string' && EST[id] && G.maps[id]) {
    const m = G.maps[id], de = G.map && G.map.id; if (id === 'house' && G.sleep && de === 'house_2') return;
    if (m.solid(x, y) || m.warps.some(w => w.x === x && w.y === y)) { const q = hueco(m, x, y); if (q) [x, y] = q; }
    if (de && de !== id && casa2(de) === casa2(id)) { const t = G.tour; G.tour = 1; goMapE(id, x, y); G.tour = t; return; }
  }
  goMapE(id, x, y);
};

/* ---- colocar muebles también arriba, sin tapar la escalera ni la puerta ---- */
const canPE = canPlace; canPlace = function (id, x, y) {
  const m = G.map; if (!m || !EST[m.id]) return canPE(id, x, y); const [w, h] = footOf({ t: id }); for (const q of m.warps) for (const b of q.up ? [q.y, q.y + 1] : [q.y - 1, q.y]) if (q.x >= x && q.x < x + w && b >= y && b < y + h) return false;
  if (m.id !== 'house_2') return canPE(id, x, y); if (HOMEO(id) || id.startsWith('p_') || y < 3) return false;
  if (id.startsWith('alf_')) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!m.in(x + i, y + j) || SOLIDG.has(m.gt(x + i, y + j)) || overP(x + i, y + j)) return false; return true; }
  const a = P().x >> 4, b = P().y - 3 >> 4; return m.free(x, y, w, h) && (WALKO.has(id) || !(a >= x && a < x + w && b >= y && b < y + h));
};
const suyaE = suya; suya = function (m) { suyaE(m); const u = G.maps[m.id + '_2']; if (u) suyaE(u); };

/* ---- guardar y cargar ---- */
const limpio = m => m.objs.map(({ sk, tr, ...o }) => o);
const saveE = save; save = function () {
  const p = P(), S = p.pisos = {}; if (G.maps.house_2) S.house_2 = limpio(G.maps.house_2).filter(o => !o.fix);
  for (const q of CASAS) if (miCasa(q)) { p.casas[q.id].v = 2; const u = G.maps['vc_' + q.id + '_2']; if (u) S[u.id] = limpio(u); } return saveE();
};
function rellena(m, L) { m.objs = []; m.occ.clear(); for (const o of L) m.add({ ...o }); }
function mudanza(m, cosas, cofres) { // lleva los cofres con lo de dentro y busca sitio a lo demás
  const base = m.objs.find(o => o.t === 'chest'), sobra = [];
  cofres.forEach((c, i) => { if (!i && base) { base.inv = c.inv; return; } const q = hueco(m, c.x, c.y); if (q) m.add({ ...c, x: q[0], y: q[1], fix: undefined, pl: 1 }); else sobra.push(...c.inv.filter(s => s)); });
  for (const o of cosas) { const [w, h] = footOf(o), q = hueco(m, o.x, o.y, w, h); if (q) { const n = { ...o, x: q[0], y: q[1] }; delete n.fix; m.add(n); } else sobra.push({ id: o.t, n: 1 }); }
  for (const s of sobra) { const c = m.objs.filter(o => o.t === 'chest'); let ok = 0; for (const k of c) { const i = k.inv.findIndex(z => !z); if (i >= 0) { k.inv[i] = s; ok = 1; break; } } if (!ok) give(s.id, s.n || 1); }
}
const loadE = load; load = function () {
  const s = JSON.parse(localStorage.getItem(SAVEK) || 'null'), r = loadE.apply(this, arguments); if (!r || !s) return r; const p = P(), v = G.maps.valle; puertas(v);
  if ((s.house.w || 17) !== EST.house.w + 2 || s.house.g.reduce((a, n, i) => a + (i & 1 ? n : 0), 0) !== (EST.house.w + 2) * (EST.house.h + 5)) { // casa con el tamaño antiguo
    const m = G.maps.house = haz('house', { tx: 29, ty: 14 }), L = s.house.o; mudanza(m, L.filter(o => o.pl && o.t !== 'chest'), L.filter(o => o.t === 'chest' && o.inv)); if (G.map.id === 'house') { G.map = null; goMap('house', 3, 5); }
  }
  const S = p.pisos || {}; for (const o of S.house_2 || []) { const m = G.maps.house_2; if (m.objs.some(q => !q.fix && q.t === o.t && q.x === o.x && q.y === o.y)) continue; const q = o.over ? [o.x, o.y] : hueco(m, o.x, o.y, ...footOf(o)); if (q) m.add({ ...o, x: q[0], y: q[1] }); else give(o.t, 1); }
  for (const q of CASAS) {
    if (!miCasa(q)) continue; const id = 'vc_' + q.id, c = p.casas[q.id];
    if (c.o && c.v !== 2) { const m = G.maps[id] = haz(id, G.maps[id].warps.find(w => w.to === 'valle')), n = {}; suyaE(m); for (const e of LAYV[id]) n[e[0]] = (n[e[0]] || 0) + 1; mudanza(m, c.o.filter(o => o.pl && o.t !== 'chest' && !(n[o.t]-- > 0)), c.o.filter(o => o.t === 'chest')); c.v = 2; c.o = limpio(m); if (G.map.id === id) G.map = m; }
    const u = G.maps[id + '_2']; if (S[id + '_2']) rellena(u, S[id + '_2']); else suyaE(u);
  }
  if (p.duerme && G.maps[p.duerme] && miCasa(casaDe(p.duerme))) { const q = casaDe(p.duerme); goMap(p.duerme, q.ex, EST[p.duerme].h + 1); }
  return r;
};
const newE = newGame; newGame = function (a, b) { newE(a, b); puertas(G.maps.valle); };

/* ---- las escenas apuntan a los muebles nuevos ---- */
const LUGAR = { 'house,4,10': [2, 9], 'house,9,4': [6, 4], 'house,13,6': [12, 4] };
for (const id in QDEF) for (const s of QDEF[id].st) if (Array.isArray(s.at)) for (const a of s.at) if (Array.isArray(a)) { const q = LUGAR[a.slice(0, 3).join()]; if (q) [a[1], a[2]] = q; }

/* ---- usar los muebles ---- */
const mia = () => ['house', 'house_2', 'valle'].includes(G.map.id) || enMiCasa();
Object.assign(XACT, {
  camag() { if (!mia()) return msg(casaDe(G.map.id) ? 'Todavía no es tu casa' : 'Esta cama es de otra persona. Está muy bien hecha.'); ask('', 'Descansar', '¿Dormir hasta mañana? La partida se guardará.', [['Dormir', () => { G.sleep = 1.6; sfx('magic'); }], ['Aún no', () => { }]]); },
  fogon(o) { sfx('open'); G.ui = { k: 'cook', o }; }, encim(o) { if ((o.v | 0) === 1) { const p = P(); p.water = clamp(p.water + 20, 0, 100); return sfx('water'); } sfx('open'); G.ui = { k: 'cook', o }; }, nevera() { msg('Queso, medio limón y una nota: «compra leche».'); },
  libr() { msg(pick(TIPS)); }, escrit() { msg(pick(TIPS)); }, pilal() { msg(pick(TIPS)); }, chimen() { msg('El fuego cruje. Se está muy bien aquí.'); }, estuf() { msg('Da un calor estupendo.'); },
  tocad() { msg('Te colocas el pelo. Se descoloca solo.'); }, lavab() { sfx('water'); msg('Cara lavada, ideas claras.'); }, banera() { const p = P(); p.temp = Math.max(p.temp, 60); p.cold = 0; sfx('water'); msg('Un baño caliente con mucha espuma.'); }, wcc() { sfx('water'); msg('Ocupado. Ahora ya no.'); },
  pianc() { [1, 1.25, 1.5, 2, 1.5].forEach((f, i) => setTimeout(() => sfx('magic', f), i * 160)); msg('Suena redondo. Alguien aplaude, y no hay nadie.'); }, bola() { msg('Ves a alguien mirando una bola de cristal. Se te parece.'); }, arcon() { msg('Mantas dobladas y olor a lavanda.'); }, biomb() { msg('Detrás no hay nadie. Ahora.'); },
  comed() { msg('La mesa está puesta.'); }, mredo() { msg('El té sigue caliente.'); }, mesac() { msg('Una taza a medias y buena conversación.'); }, comod() { msg('Calcetines. Todos sueltos.'); },
});
for (const t of ['sofag', 'sofab', 'sofal', 'silla', 'cojin']) XACT[t] = () => msg('Descansas un momento');

/* ---- a la venta: cada pieza en una sola tienda ---- */
const NUEVO_M = [['camag', 'Cama con guirnalda', 780], ['silla', 'Silla de respaldo', 95], ['comod', 'Cómoda', 340], ['mesac', 'Mesa baja', 210], ['cojin', 'Cojín redondo', 65], ['arcon', 'Baúl de mantas', 260], ['pilal', 'Pila de libros', 60], ['encim', 'Encimera', 380], ['fogon', 'Fogón', 720], ['estuf', 'Estufa de tubo', 640], ['nevera', 'Nevera', 560], ['biomb', 'Biombo', 240]];
const NUEVO_C = [['pianc', 'Piano de cola', 9500], ['sofag', 'Sofá de tres plazas', 1700], ['sofal', 'Sofá de lado', 1300], ['sofab', 'Sofá de espaldas', 1500], ['mredo', 'Mesa redonda tallada', 1400], ['comed', 'Gran mesa vestida', 1900], ['libr', 'Librería de arcos', 1200], ['escrit', 'Escritorio de despacho', 2100], ['tocad', 'Tocador', 1350], ['chimen', 'Chimenea de piedra', 4200], ['banera', 'Bañera con patas', 3800], ['lavab', 'Lavabo con espejo', 1600], ['wcc', 'Inodoro de porcelana', 900], ['candel', 'Candelabro', 750], ['bola', 'Bola de cristal', 980]];
for (const [L, D, d] of [[NUEVO_M, DECO_M, 'De la tienda de Pía, en Mitria.'], [NUEVO_C, DECO_C, 'De la Maison Octavio, en Puerto Áurea.']]) for (const [id, n, pr] of L) { mkIt(id, n, pr, d); D.push([id, pr]); }

/* ---- casas en venta: vacías, solo con paredes, suelos, ventanas y escalera; los muebles los pone quien la compra ---- */
const VENT = { vc_atico: [2, 4, 10], vc_atico_2: [1.5, 4, 10], vc_hiedra: [2, 5, 12.5], vc_hiedra_2: [2, 5, 11.5], vc_canal: [1.5, 4.5, 11, 14], vc_canal_2: [2.5, 10.5, 13.5], vc_torre: [2, 4.8, 11, 14], vc_torre_2: [2, 5, 12.5], vc_mirador: [2, 6, 13.5, 17.5], vc_mirador_2: [2, 5, 10.2, 15] };
const VACIAS = {}; for (const id in VENT) VACIAS[id] = { con: [EST[id].L, EST[id].ch], sin: [[...EST[id].L.filter(q => q[0] === 'tabiq'), ...VENT[id].map(x => Pa('ventl', x))], undefined] };
function amuebla(k) { for (const id in VACIAS) { const e = EST[id]; [e.L, e.ch] = VACIAS[id][k ? 'con' : 'sin']; LAY[id] = e.L; } } amuebla(0);
// una casa comprada hace mucho, cuando venían amuebladas, conserva sus muebles; las que siguen en venta quedan vacías
const loadVacia = load; load = function () {
  let r; amuebla(1); try { r = loadVacia.apply(this, arguments); } finally { amuebla(0); }
  if (G.maps) sinCartel(); if (G.maps) for (const q of CASAS) if (!miCasa(q)) for (const id of ['vc_' + q.id, 'vc_' + q.id + '_2']) { const m = G.maps[id]; if (m) G.maps[id] = haz(id, m.warps.find(w => w.to === 'valle')); }
  return r;
};
