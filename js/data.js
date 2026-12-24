'use strict';
/* ===== Datos: objetos, cultivos, recetas, vecinos, misiones ===== */
const SEASONS = ['Primavera', 'Verano', 'Otoño', 'Invierno'], DAYS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];

/* ---- plantillas de iconos ---- */
const TM = {
  ore: (c) => `e 8 9 6 5 #98919c;e 5 8 1 1 ${c};e 9 7 2 1 ${c};e 11 11 1 1 ${c};e 7 12 1 1 ${c}`,
  bar: (c) => `p ${c} 3 7 11 4 14 8 6 12;d #fff 5 7 6 7 7 6 8 6;l 6 12 14 8 1 #0004`,
  gem: (c) => `p ${c} 5 3 11 3 14 7 8 14 2 7;d #fff 5 5 6 4 5 6 4 6;l 2 7 14 7 1 ${c}`,
  shard: (c) => `p ${c} 7 2 10 6 9 14 6 14 5 6;p ${c} 11 7 14 9 11 14 9 13;p ${c} 4 8 6 13 3 13 1 10;d #fff 7 4 7 5 7 6 12 9 3 10`,
  fish: (c, b = '#eee') => `p ${c} 1 5 4 8 1 12;e 8 8 5 3 ${c};f 6 10 5 1 ${b};d #223 11 7;p ${c} 7 3 10 5 6 6`,
  longfish: (c, b = '#eee') => `l 2 11 6 7 3 ${c};l 6 7 13 6 3 ${c};f 7 8 5 1 ${b};d #223 13 5;l 1 13 3 11 2 ${c}`,
  flower: (c, k = '#fd5', l = '#3a8') => `l 8 9 8 14 1 ${l};e 5 13 2 1 ${l};e 11 12 2 1 ${l};e 5 6 2 2 ${c};e 11 6 2 2 ${c};e 8 3 2 2 ${c};e 6 9 2 1 ${c};e 10 9 2 1 ${c};e 8 6 1 1 ${k}`,
  mush: (c, s = '#fff') => `r 6 8 5 6 #f3e3c8;e 8 6 6 4 ${c};f 2 8 13 1 #e0c0a0;d ${s} 5 5 9 4 11 6 7 7`,
  bag: (c) => `r 3 5 10 9 #d9ab6c;f 4 3 8 2 #b98548;e 8 9 3 3 ${c}`,
  pot: (c, b) => `e 8 10 5 4 ${c};r 6 3 5 3 ${c};f 5 2 7 1 ${c};f 4 9 9 1 ${b || '#fff'};d ${b || '#fff'} 5 11 8 11 11 11`,
  jar: (c) => `r 4 5 9 9 ${c};f 5 3 7 2 #c98;d #fff 5 7 5 8 5 9`,
  bowl: (c, d = '#fff') => `e 8 8 6 3 ${c};p #b5713e 2 8 14 8 11 14 5 14;d ${d} 6 7 9 8 11 7`,
  plate: (c, d = '#fff') => `e 8 11 7 3 #e8e8f4;e 8 8 5 3 ${c};d ${d} 6 7 8 6 10 8`,
  leaf: (c) => `p ${c} 13 2 14 8 9 13 4 13 3 8 7 4;l 3 14 11 5 1 #0003`,
  root: (c, l = '#3b7') => `e 8 9 5 4 ${c};p ${c} 5 11 11 11 8 15;l 8 5 5 1 2 ${l};l 8 5 11 1 2 ${l};l 8 5 8 2 1 ${l}`,
  fruit: (c, l = '#3b7') => `e 8 9 5 5 ${c};l 8 4 9 1 1 #743;e 11 3 2 1 ${l}`,
  berry: (c, l = '#3b7') => `e 5 10 3 3 ${c};e 11 10 3 3 ${c};e 8 6 3 3 ${c};e 8 3 3 1 ${l}`,
  statue: (c) => `r 3 12 11 3 ${c};e 8 8 3 4 ${c};e 8 4 2 2 ${c};p ${c} 5 6 1 3 3 10;p ${c} 11 6 15 3 13 10`,
  coin: (c) => `e 8 8 6 6 ${c};e 8 8 3 3 ${c};d #fff 5 4 6 3`,
  pend: (c) => `l 3 1 8 9 1 #c96;l 13 1 8 9 1 #c96;e 8 11 3 3 ${c}`,
  tablet: (c, g) => `r 3 2 10 12 ${c};f 5 4 6 1 ${g};f 5 6 4 1 ${g};f 5 8 6 1 ${g};f 5 10 5 1 ${g}`,
  sword: (c) => `l 5 10 13 2 2 ${c};l 6 9 13 2 1 #fff;l 3 8 7 12 2 #a73;l 2 13 4 11 2 #743`,
  axe: (c) => `l 3 14 11 4 2 #a65b32;p ${c} 7 2 11 1 15 6 13 10 10 6;d #fff 10 3 11 3`,
  pick: (c) => `l 3 14 11 5 2 #a65b32;l 5 3 10 3 2 ${c};l 10 3 13 6 3 ${c};l 13 6 13 11 2 ${c};d #fff 6 2 8 2`,
  hoe: (c) => `l 3 14 11 4 2 #a65b32;p ${c} 8 2 14 2 14 8 11 6;d #fff 10 2 11 2`,
  shovel: (c) => `l 2 14 9 7 2 #a65b32;p ${c} 8 5 12 1 15 4 11 9;d #fff 11 3 12 3`,
  can: (c) => `e 7 9 4 4 ${c};l 10 9 14 5 2 ${c};r 4 5 6 2 ${c};l 2 6 3 11 1 ${c};d #5bf 14 3 15 5`,
  rod: (c) => `l 2 14 13 3 1 #a65b32;l 3 14 5 11 2 ${c};l 14 3 14 10 1 #dde;d #e44 14 11 13 11`,
  net: (c) => `l 2 14 8 8 2 #a65b32;e 11 5 4 4 ${c};e 11 5 2 2 #dff`,
  bug: (c, d = '#322') => `e 8 9 4 5 ${c};e 8 4 2 1 ${d};l 8 5 8 13 1 ${d};d ${d} 3 7 2 6 3 10 2 11 13 7 14 6 13 10 14 11 6 2 10 2`,
  fly: (c, d = '#322') => `e 5 6 3 3 ${c};e 12 6 3 3 ${c};e 5 11 2 2 ${c};e 12 11 2 2 ${c};l 8 4 8 13 1 ${d};d #fff 5 6 12 6;d ${d} 7 3 10 3`,
  pick2: (c) => `r 3 3 10 10 ${c}`,
};
const TIERC = ['#b08a7a', '#e08a4a', '#cfd8e6', '#ffd04a', '#b98cff'], TIERN = ['gastad@', 'de Cobre', 'de Hierro', 'de Oro', 'de Bruma'];

/* id|nombre|cat|precio|icono|props */
const RAW = `
axe|Hacha|tool|0|axe
pick|Pico|tool|0|pick
hoe|Azada|tool|0|hoe
can|Regadera|tool|0|can
sword|Espada|tool|0|sword
shovel|Pala|tool|0|shovel
rod|Caña de pescar|tool|0|rod
net|Cazamariposas|tool|0|net
wood|Madera|mat|3|r 2 6 12 5 #c07a42;e 13 8 1 2 #f0c890;l 3 8 10 8 1 #8a5030
hardwood|Madera noble|mat|14|r 2 5 12 6 #7a4634;e 13 8 1 3 #d09060;l 3 8 10 8 1 #4a2620
stone|Piedra|mat|2|e 8 9 6 4 #b8aea4
fiber|Fibra|mat|2|l 4 14 6 3 1 #4b8;l 8 14 8 2 1 #6c8;l 12 14 10 4 1 #4b8;f 4 9 9 2 #c96
clay|Arcilla|mat|8|p #e0704a 3 12 5 6 9 3 13 8 13 13
peat|Turba|mat|5|p #7a4a34 2 8 9 4 14 8 7 13
resin|Resina|mat|10|e 8 9 4 5 #f5a623;p #f5a623 6 6 10 6 8 1
coal|Carbón|mat|8|e 6 10 4 3 #3a3648;e 11 9 3 4 #454055;e 8 6 3 3 #524c66
hay|Heno|mat|6|r 2 5 12 9 #f0c850;l 5 5 5 13 1 #b5843a;l 11 5 11 13 1 #b5843a
wool|Lana|mat|90|e 5 9 3 3 #fff;e 11 9 3 3 #fff;e 8 6 4 3 #fff;e 8 11 4 3 #f4ecff
slime|Baba|mat|6|e 8 10 6 4 #7de06a;e 8 6 2 3 #7de06a
wing|Ala de murciélago|mat|10|p #7a5a9a 2 4 14 3 12 11 9 8 6 13
shade|Jirón de sombra|mat|22|e 8 6 4 4 #5a3a8a;p #5a3a8a 4 8 12 8 9 15;d #fff 6 6 10 6
spore|Espora|mat|12|e 8 8 3 3 #f6a;d #f9c 3 4 13 5 4 13 12 12
core|Corazón de roca|mat|40|e 8 8 5 5 #6a6478;e 8 8 2 2 #4ff
glass|Vidrio|mat|30|p #aef 3 3 13 3 13 13 3 13;l 5 9 9 5 1 #fff
c_ore|Mineral de cobre|ore|8|ore:#e8824a
i_ore|Mineral de hierro|ore|16|ore:#dfe6f0
g_ore|Mineral de oro|ore|35|ore:#ffd23a
m_ore|Mineral de bruma|ore|70|ore:#b27bff
c_bar|Lingote de cobre|ore|50|bar:#e8824a
i_bar|Lingote de hierro|ore|100|bar:#c8d2e2
g_bar|Lingote de oro|ore|220|bar:#ffcf3a
m_bar|Lingote de bruma|ore|450|bar:#a874ff
quartz|Cuarzo|gem|30|shard:#eef4ff
amethyst|Amatista|gem|90|gem:#b45cff
topaz|Topacio|gem|100|gem:#ffb52e
emerald|Esmeralda|gem|180|gem:#2ed47a
ruby|Rubí|gem|220|gem:#ff3b5c
sapphire|Zafiro|gem|220|gem:#3b7bff
diamond|Diamante|gem|500|gem:#c8f6ff
mistgem|Lágrima de bruma|gem|700|e 8 10 4 4 #e08cff;p #e08cff 5 8 11 8 8 1;d #fff 6 9 6 10
dandelion|Diente de león|forage|12|flower:#ffd42e:#fa3|food:6
violet|Violeta|forage|18|flower:#8f5bd8:#fd5
fiddle|Helecho rizado|forage|20|e 8 7 5 5 #4bb04a;e 9 8 2 2 #8de07a;l 5 11 7 15 2 #4bb04a|food:12
garlic|Ajo silvestre|forage|16|e 8 10 5 4 #f4ecf4;p #f4ecf4 6 7 10 7 8 2|food:8
hibiscus|Hibisco|forage|22|flower:#ff5a6a:#fe8
blackberry|Mora silvestre|forage|14|berry:#5a2f8a|food:12,water:5
mint|Menta|forage|14|leaf:#3cc88a|food:4,water:6
aloe|Áloe|forage|20|l 8 14 3 4 2 #4bb06a;l 8 14 13 4 2 #4bb06a;l 8 14 8 1 3 #63cc80|hp:20
chestnut|Castaña|forage|18|e 6 9 4 4 #8a4a2a;e 11 10 3 3 #a85c34;d #fc9 6 5 11 7|food:14
bolete|Boleto|forage|28|mush:#a8623a:#c98|food:15
amanita|Seta roja|forage|15|mush:#e8384a|food:5,hp:-15
rosehip|Escaramujo|forage|18|berry:#e2483a|food:8,water:4
snowdrop|Campanilla|forage|24|flower:#eef6ff:#8d8
frostlily|Lirio helado|forage|34|flower:#8fd4ff:#fff
holly|Acebo|forage|20|e 5 6 4 2 #2a9a5a;e 11 6 4 2 #2a9a5a;e 6 10 2 2 #e33;e 10 10 2 2 #e33;e 8 8 2 2 #f44
pinecone|Piña de pino|forage|10|e 8 9 4 5 #9a5c38;l 5 7 11 7 1 #6a3a24;l 5 10 11 10 1 #6a3a24
shell|Concha|forage|18|p #ff9a8a 8 3 14 8 11 13 5 13 2 8;l 8 4 8 12 1 #fcd;l 5 6 7 12 1 #fcd;l 11 6 9 12 1 #fcd
nautilus|Nautilo|forage|40|e 8 8 6 5 #f2b45a;e 9 8 3 3 #c87a3a;e 9 8 1 1 #fea
coral|Coral|forage|45|l 8 14 8 6 2 #ff6a8a;l 8 9 3 4 2 #ff6a8a;l 8 8 13 3 2 #ff6a8a;l 8 6 8 2 1 #ff9ab0
glowcap|Seta luminosa|forage|38|mush:#4ad8f0:#dff|food:10
crystalberry|Baya de cristal|forage|50|berry:#8af0ff:#6cf|food:12,water:15
egg|Huevo|food|40|e 8 9 4 5 #fff2dc|food:10
milk|Leche|food|75|r 5 5 7 10 #f8fbff;f 6 2 5 3 #cde;f 5 9 7 3 #6bf|food:12,water:25
truffle|Trufa|food|180|e 8 9 5 4 #5a3a34;d #a87 5 8 9 6 11 10|food:8
honey|Miel|food|110|jar:#ffb52e|food:15,en:10
apple|Manzana|food|30|fruit:#e8344a|food:16,water:8
cherry|Cereza|food|32|e 5 11 3 3 #e0284a;e 11 11 3 3 #e0284a;l 5 8 9 2 1 #4a8;l 11 8 9 2 1 #4a8|food:12,water:8
orange|Naranja|food|34|fruit:#ff9a2e|food:14,water:14
wbottle|Agua fresca|food|5|r 5 5 7 10 #6cc8ff;f 6 2 5 3 #c98;d #fff 6 7 6 8|water:40
fried|Huevo frito|food|70|e 8 9 6 4 #fff;e 8 8 2 2 #ffc02e|food:30,en:10
toast|Pan rústico|food|60|e 8 8 6 4 #d9964a;l 5 6 6 9 1 #fd9;l 9 6 10 9 1 #fd9|food:35
soup|Crema de nabo|food|140|bowl:#f6e2c8:#c7a|food:45,water:20,warm:25
stew|Estofado del minero|food|210|bowl:#a84a2a:#fb5|food:70,hp:20,warm:35
salad|Ensalada del prado|food|100|bowl:#5cc86a:#f55|food:35,water:15,en:15
fishgrill|Pescado a la brasa|food|120|plate:#d08a4a:#fd9|food:50,hp:15
sushi|Rollo del río|food|190|r 3 6 10 6 #234;e 8 8 4 2 #fff;e 8 8 1 1 #f86|food:40,en:30
pie|Tarta de calabaza|food|320|p #f09030 2 10 14 6 14 12 2 14;l 2 9 14 5 2 #e8b878;e 9 6 1 1 #fff|food:60,en:40
jam|Mermelada|food|160|jar:#d8304a|food:25,en:20
cheese|Queso|food|170|p #ffd24a 2 9 13 4 14 12 2 13;d #c93 5 11 9 10 11 8|food:35,hp:10
omelette|Tortilla de setas|food|180|plate:#ffd45a:#a63|food:55,en:15
cornsoup|Crema de maíz|food|200|bowl:#ffd84a:#fff|food:50,water:20,warm:25
tea|Infusión de menta|food|60|r 3 6 9 8 #fff;l 13 8 13 11 2 #fff;f 4 6 7 2 #8c6|water:45,en:15,warm:20
chili|Chile ardiente|food|220|bowl:#e0341e:#fc4|food:55,warm:50
glowsoup|Sopa luminosa|food|260|bowl:#4ad8f0:#fff|food:40,water:20,hp:30,en:20
potionh|Poción de vida|food|150|e 8 10 5 4 #ff4a5c;r 6 2 5 5 #fcc;f 6 1 5 1 #a63|hp:60
potione|Elixir de brío|food|150|e 8 10 5 4 #5cd83a;r 6 2 5 5 #dfc;f 6 1 5 1 #a63|hp:35,warm:40
bandage|Vendaje|food|30|r 3 5 10 7 #fff4e4;f 7 6 2 5 #e44;f 5 8 6 1 #e44|hp:30
oil|Aceite de farol|misc|25|e 8 10 4 4 #ffc23a;r 7 3 3 4 #ffe9a0;f 6 2 5 1 #743
essence|Esencia|misc|0|gem:#a05cff
bait|Cebo|misc|5|l 4 11 7 6 2 #f79;l 7 6 12 9 2 #f79
f_carp|Carpa|fish|30|fish:#b0964a
f_trout|Trucha arcoíris|fish|55|fish:#6ab0a0:#fab
f_perch|Perca|fish|40|fish:#7fae4a:#fe9
f_salmon|Salmón|fish|80|fish:#e8705a:#fdc
f_pike|Lucio|fish|95|longfish:#5a8a5a
f_catfish|Siluro|fish|130|fish:#5a5468:#cab
f_sardine|Sardina|fish|25|longfish:#8ab4dc
f_bream|Dorada|fish|60|fish:#d8dce8:#fd6
f_tuna|Atún|fish|140|fish:#3a5a9a:#dde
f_puffer|Pez globo|fish|160|e 8 8 5 5 #f0c84a;d #fff 6 11 8 11 10 11;d #223 11 6;p #f0c84a 1 5 4 8 1 11;d #a73 8 2 4 3 12 3
f_squid|Calamar|fish|110|e 8 5 4 4 #f09ab0;l 5 8 4 14 1 #f09ab0;l 8 8 8 14 1 #f09ab0;l 11 8 12 14 1 #f09ab0;d #223 6 6 10 6
f_ghost|Pez fantasma|fish|200|fish:#cfd4ff:#fff
f_lava|Anguila de magma|fish|300|longfish:#ff5a1e:#fd4
f_moon|Pez luna|fish|420|e 8 8 5 5 #ffe98a;d #223 11 7;p #ffe98a 1 6 4 8 1 11;d #fff 6 5 7 5
boot|Bota vieja|misc|1|r 5 2 5 9 #7a5a44;r 5 10 9 4 #6a4a38
b_white|Mariposa blanca|bug|20|fly:#f4f4ff
b_mon|Mariposa monarca|bug|45|fly:#ff8a2e
b_blue|Morfo azul|bug|80|fly:#3aa0ff
b_lady|Mariquita|bug|25|bug:#f03a3a
b_beetle|Escarabajo jade|bug|60|bug:#2ec48a
b_fire|Luciérnaga|bug|50|bug:#5a4a5a;e 8 13 3 2 #eaff5a
b_moth|Polilla lunar|bug|110|fly:#a8f0c8
b_cave|Araña de cuarzo|bug|90|e 8 9 4 3 #cfe;d #334 2 5 3 6 13 6 14 5 2 13 3 12 14 13 13 12 7 8 10 8
b_dragon|Libélula|bug|40|l 3 13 11 5 2 #3ab8c8;e 6 5 4 1 #dff;e 11 11 1 3 #dff;e 12 4 1 1 #e55
b_snow|Polilla de nieve|bug|95|fly:#cfe8ff:#68a
a_cup|Copa de Aurel|art|120|p #3ac0b0 4 2 12 2 10 8 6 8;f 7 8 3 4 #3ac0b0;r 5 12 7 2 #a78bd0
a_coin|Moneda de Aurel|art|90|coin:#f0b83a
a_circlet|Diadema astada|art|260|l 4 13 2 4 2 #f0b83a;l 12 13 14 4 2 #f0b83a;l 4 12 12 12 3 #f0b83a;e 8 9 1 2 #3ce
a_scepter|Cetro real|art|300|l 3 14 10 5 2 #c98a3a;e 11 4 3 3 #2ed4a0
a_sword|Hoja de bronce|art|180|sword:#5ab8a8
a_crown|Corona perdida|art|480|p #ffcf3a 2 12 2 4 5 8 8 3 11 8 14 4 14 12;d #e35 8 10;d #3be 5 10 11 10
a_feather|Colgante pluma|art|140|l 3 1 8 6 1 #7a5a44;l 13 1 8 6 1 #7a5a44;p #3a8cff 7 5 10 6 9 14 7 14
a_bracelet|Brazalete de gemas|art|150|e 8 8 6 5 #e8c05a;e 8 8 3 2 #0000;e 3 9 1 1 #f35;e 8 13 1 1 #39f;e 13 8 1 1 #3d8
k_horn|Cuerno de Kaldor|art|130|l 3 4 6 11 3 #f4e8d0;l 6 11 13 12 3 #e0ccaa;f 2 2 4 2 #c93
k_sword|Mandoble de Kaldor|art|200|sword:#d8dee8
k_bust|Busto imperial|art|240|r 4 12 9 3 #b0a8b4;e 8 9 4 3 #d8d2dc;e 8 5 3 4 #e8e2ec;f 5 2 7 1 #3a5
k_breast|Coraza imperial|art|280|p #b8c6d8 3 3 6 4 10 4 13 3 12 14 4 14;l 8 5 8 13 1 #7a8aa4
k_shield|Escudo oxidado|art|110|p #a8683a 3 3 13 3 13 9 8 15 3 9;e 8 7 2 2 #d8a05a
k_banner|Estandarte|art|160|p #c8364a 4 3 12 3 12 13 8 10 4 13;f 3 1 11 2 #c93;e 8 6 2 2 #fd5
d_draco|Estatuilla de dragón|art|320|statue:#c8c2d0
d_tablet|Tablilla negra|art|210|tablet:#3a3648:#8a7ab8
d_cube|Cubo murmurante|art|260|r 3 3 11 11 #c8b48a;d #432 6 6 10 6 6 7 10 7;f 6 10 5 1 #432
d_map|Mapa del revés|art|70|p #f0e0b8 2 4 6 2 10 4 14 2 14 12 10 14 6 12 2 14;d #c33 10 8 11 9 9 9 10 10;l 4 6 7 10 1 #a87
d_stone|Piedra sin peso|art|230|e 8 6 5 5 #3a3450;f 5 14 7 1 #0003
d_mirror|Espejo de bruma|art|340|e 9 6 4 5 #8a5ae0;e 9 6 2 3 #2a2040;l 6 11 3 14 2 #c8a0ff
d_flute|Flauta de bruma|art|290|l 3 12 13 4 3 #b05ae0;d #fff 6 10 8 8 10 6
d_scroll|Pergamino vivo|art|250|r 3 3 11 10 #f4e8ff;f 2 2 13 2 #c8a;f 2 12 13 2 #c8a;f 5 6 7 1 #a6e;f 5 8 5 1 #a6e
o_tri|Trilobite|art|100|e 8 8 5 6 #a8845a;l 4 6 12 6 1 #644;l 4 8 12 8 1 #644;l 4 10 12 10 1 #644
o_amber|Insecto en ámbar|art|190|e 8 8 5 6 #ffb82e;l 6 7 10 10 1 #532;d #532 6 10 10 7 8 5
o_dino|Dinosaurio diminuto|art|350|l 4 13 7 8 1 #f4ecd8;l 7 8 12 9 2 #f4ecd8;l 7 8 5 3 1 #f4ecd8;e 4 3 2 1 #f4ecd8;l 12 9 14 5 1 #f4ecd8;l 10 10 10 14 1 #f4ecd8
o_fern|Helecho fósil|art|80|p #b8aea4 3 3 13 2 14 13 2 14;l 8 4 8 13 1 #654;l 8 7 5 5 1 #654;l 8 7 11 5 1 #654;l 8 10 5 8 1 #654;l 8 10 11 8 1 #654
o_claw|Garra de dragón|art|270|l 3 5 9 4 3 #fff;l 9 4 13 9 3 #f0dcc0;l 13 9 11 14 2 #d88
o_meteor|Meteorito|art|220|e 8 9 6 5 #4a3a5a;d #f7a 5 8 9 6 11 10;e 7 11 1 1 #f93
n_bottle|Mensaje en botella|art|90|r 5 5 7 10 #a8e8e0;f 7 2 3 3 #c98;r 6 8 5 4 #fff4d0
n_doll|Figura de porcelana|art|170|p #4ab88a 5 8 11 8 14 14 2 14;e 8 5 3 3 #fdd;f 5 2 7 2 #d86
n_glass|Vidrios marinos|art|110|e 4 6 2 2 #5cf;e 11 5 2 2 #7e9;e 7 11 2 2 #f8a;e 12 11 2 1 #fd6
n_comb|Peine de sirena|art|150|p #5ad8d0 2 4 14 4 13 8 3 8;l 4 8 4 13 1 #5ad8d0;l 7 8 7 13 1 #5ad8d0;l 10 8 10 13 1 #5ad8d0;l 13 7 13 12 1 #5ad8d0
n_pearl|Perla marea|art|300|e 8 8 5 5 #f0f4ff;p #f8a8b8 1 10 15 10 11 15 5 15
n_bell|Campana de barco|art|140|p #ffc23a 6 3 10 3 13 12 3 12;e 8 13 1 1 #a63;f 7 1 3 2 #a63
heart|Corazón de la Bruma|art|5000|e 5 6 3 3 #ff5cc0;e 11 6 3 3 #ff5cc0;p #ff5cc0 2 7 14 7 8 14;d #fff 4 5 5 5
coat|Abrigo de lana|misc|600|p #c8486a 4 3 12 3 14 12 11 12 11 14 5 14 5 12 2 12;f 6 2 5 2 #fff;f 5 12 7 2 #fff
glantern|Farol de cristal|misc|900|r 5 5 7 8 #9ff;f 4 3 9 2 #a7f;f 4 13 9 2 #a7f;l 6 2 10 2 1 #a7f;e 8 9 2 2 #fff
`;
const ITEMS = {};
for (const ln of RAW.trim().split('\n')) { const [id, name, cat, price, icon, pr] = ln.split('|'); const it = ITEMS[id] = { id, name, cat, price: +price, icon }; if (pr) for (const kv of pr.split(',')) { const [k, v] = kv.split(':'); it[k] = +v; } }

/* ---- cultivos: id, nombre, estaciones, días, recrecer, precio, coste, forma, color, colorHoja ---- */
const CROPS = {};
for (const ln of `
turnip|Nabo|0|4|0|35|15|root|#e8a0e0|#3fae5a
potato|Patata|0|6|0|70|30|leafroot|#d8a860|#4aa84a
cabbage|Col|0|7|0|105|45|head|#8fe07a|#3fae5a
strawberry|Fresa|0|8|3|60|70|berry|#ff3a4e|#3fae5a
tulip|Tulipán|0|5|0|60|25|tulip|#ff9ac0|#3fae7a
tomato|Tomate|1|7|3|50|45|vine|#f0382e|#3f9a4a
corn|Maíz|1.2|9|4|60|60|stalk|#ffd83a|#6fbf4a
watermelon|Sandía|1|10|0|260|90|melon|#2f9a4a|#3f9a4a
chilli|Guindilla|1|5|3|40|40|vine|#ff4a1e|#4fae3a
sunflower|Girasol|1.2|7|0|110|45|sun|#ffc21e|#4f9a3a
pumpkin|Calabaza|2|11|0|300|100|melon|#ff8c1e|#5a9a3a
eggplant|Berenjena|2|6|4|55|45|vine|#7a3ab0|#4a8a4a
wheat|Trigo|1.2|4|0|28|10|wheat|#f0c850|#b8b04a
cranberry|Arándano rojo|2|7|4|60|75|berry|#c81e3e|#8a5a3a
beet|Remolacha|2|6|0|95|35|root|#b0245a|#6a9a3a
leek|Puerro|3|6|0|90|35|stalkroot|#f0f4e0|#4aa87a
snowcabbage|Col de nieve|3|8|0|150|60|head|#dff0ff|#7ab8d8
icebell|Campana de hielo|3|6|0|110|50|tulip|#8ac8ff|#5a9ab8
mistbloom|Flor de bruma|0.1.2.3|9|0|520|250|tulip|#c87cff|#7a5ac8`.trim().split('\n')) {
  const [id, name, s, d, rg, pr, co, form, c, l] = ln.split('|');
  CROPS[id] = { id, name, seasons: s.split('.').map(Number), days: +d, regrow: +rg, form, c, l };
  const ic = { root: `root:${c}`, leafroot: `e 6 9 4 4 ${c};e 11 10 3 3 ${c};d #a73 5 8 8 11 11 9`, head: `e 8 8 6 6 ${c};l 8 3 8 13 1 ${l};l 8 9 4 5 1 ${l};l 8 9 12 5 1 ${l}`, berry: `berry:${c}`, tulip: `l 8 8 8 14 1 ${l};e 5 12 2 1 ${l};e 8 6 4 4 ${c};p ${c} 4 5 4 1 8 4 12 1 12 5`, vine: id === 'chilli' ? `l 4 13 8 9 2 ${c};l 8 9 11 5 3 ${c};l 11 4 13 2 1 #3a8` : id === 'eggplant' ? `e 6 10 4 4 ${c};l 8 8 11 5 4 ${c};e 12 3 2 1 #3a8` : `fruit:${c}`, stalk: `e 8 7 3 6 ${c};p #6b4 3 6 7 14 3 14;p #6b4 13 6 9 14 13 14`, stalkroot: `r 6 6 4 8 ${c};l 7 6 3 1 2 ${l};l 9 6 13 1 2 ${l};l 8 6 8 1 2 ${l}`, melon: `e 8 9 6 5 ${c};l 5 5 5 13 1 #0003;l 11 5 11 13 1 #0003;l 8 4 9 1 1 #4a3`, sun: `flower:${c}:#743`, wheat: `l 8 14 8 6 1 ${c};e 8 4 1 3 ${c};l 6 14 4 6 1 ${c};e 4 4 1 2 ${c};l 10 14 12 6 1 ${c};e 12 4 1 2 ${c}` }[form];
  ITEMS[id] = { id, name, cat: 'crop', price: +pr, icon: ic, food: ['tulip', 'sun', 'wheat'].includes(form) ? 0 : 14, water: ['vine', 'melon', 'berry'].includes(form) ? 12 : 3 };
  ITEMS['s_' + id] = { id: 's_' + id, name: 'Semillas de ' + name.toLowerCase(), cat: 'seed', price: +co, icon: `bag:${c}`, crop: id, desc: `Se siembra en ${s.split('.').map(x => SEASONS[x]).join(' y ')}. Tarda ${d} días${+rg ? ' y vuelve a dar cada ' + rg : ''}.` };
}
/* ---- árboles plantables ---- */
const TREES = { oak: ['Roble', 'wood'], pine: ['Pino', 'pinecone'], teal: ['Abeto azul', 'wood'], sakura: ['Cerezo en flor', 'wood'], appletree: ['Manzano', 'apple'], cherrytree: ['Cerezo', 'cherry'], orangetree: ['Naranjo', 'orange'] };
for (const [id, c, pr] of [['oak', '#5cc86a', 20], ['pine', '#2f9a5a', 20], ['sakura', '#ffb0cc', 60], ['appletree', '#e8344a', 250], ['cherrytree', '#e0284a', 280], ['orangetree', '#ff9a2e', 300]]) ITEMS['t_' + id] = { id: 't_' + id, name: 'Brote de ' + TREES[id][0].toLowerCase(), cat: 'seed', price: pr, icon: `l 8 13 8 7 1 #8a5030;e 5 6 3 2 ${c};e 11 5 3 2 ${c};r 5 12 7 3 #b5713e`, tree: id, desc: 'Plántalo sobre hierba. Crece en 8 días.' };

/* ---- colocables: id|nombre|precio|receta|categoría ---- */
const RECIPES = [], PLACE = {};
for (const ln of `
campfire|Hoguera|20|wood:8,stone:5|Supervivencia|Calienta, ilumina y permite cocinar lo básico.
torch|Antorcha|8|wood:2,resin:1|Supervivencia|La luz ahuyenta a las sombras.
bench|Mesa de trabajo|40|wood:15,stone:5|Supervivencia|Abre el catálogo completo de fabricación.
chest|Cofre|40|wood:20|Supervivencia|Guarda 30 pilas. Tíñelo de 8 colores; su cartel muestra lo que hay dentro.
furnace|Horno|80|stone:20,clay:5|Supervivencia|Funde minerales con carbón.
tent|Tienda de campaña|150|wood:15,fiber:30|Supervivencia|Duerme en cualquier parte del valle.
raincol|Barril de lluvia|60|wood:15,clay:5|Supervivencia|Bebe y recarga la regadera.
lamp|Farola|90|i_bar:1,glass:1,oil:1|Luz|Se enciende sola al anochecer.
slantern|Farol de piedra|70|stone:15,oil:1|Luz|Luz cálida y antigua.
crystallamp|Lámpara de cristal|160|quartz:3,stone:5|Luz|Brilla en violeta día y noche.
scarecrow|Espantapájaros|60|wood:10,hay:3,fiber:5|Granja|Protege los cultivos cercanos de los cuervos.
sprinkler|Aspersor|140|c_bar:1,i_bar:1|Granja|Riega 8 casillas cada mañana.
sprinkler2|Aspersor de bruma|600|g_bar:1,m_bar:1|Granja|Riega 24 casillas cada mañana.
beehive|Colmena|120|wood:20,resin:3|Granja|Miel cada 3 días (menos en invierno).
preserves|Tarro de conservas|150|wood:15,clay:8,glass:1|Granja|Convierte fruta y cultivos en mermelada, y leche en queso.
trough|Comedero|50|wood:10|Granja|Llénalo de heno para que coman tus animales.
fence|Valla de madera|4|wood:1|Decoración|
wfence|Valla blanca|6|wood:2|Decoración|
wall|Muro de piedra|6|stone:3|Decoración|
p_stone|Losa de piedra|4|stone:2|Suelos|
p_cobble|Adoquín|4|stone:1|Suelos|
p_dirt|Camino de tierra|2|peat:1|Suelos|
pot|Maceta florida|25|clay:3,fiber:2|Decoración|
flowerbox|Jardinera|35|wood:5,fiber:5|Decoración|
seat|Banco|40|wood:10|Decoración|
table|Mesa de picnic|60|wood:18|Decoración|
blanket|Manta de picnic|50|fiber:12,wool:1|Decoración|
arch|Arco de hiedra|90|wood:12,fiber:12|Decoración|
birdbath|Pila para pájaros|80|stone:15|Decoración|
birdhouse|Casita de pájaros|40|wood:8|Decoración|
guardian|Estatua alada|300|stone:40,quartz:2|Decoración|
bell|Campana del jardín|180|wood:10,g_bar:1|Decoración|
cart|Carretilla con flores|90|wood:15,i_bar:1|Decoración|
gnome|Gnomo|120|clay:12|Decoración|
gwindow|Vitrina invernal|180|glass:3,wood:8|Decoración|`.trim().split('\n')) {
  const [id, name, price, rec, cat, desc] = ln.split('|'); PLACE[id] = 1;
  ITEMS[id] = { id, name, cat: 'place', price: +price, place: id, desc: desc || 'Decora tu granja a tu gusto.' };
  RECIPES.push({ out: id, n: ['fence', 'wfence', 'p_stone', 'p_cobble', 'p_dirt', 'torch'].includes(id) ? 2 : 1, need: parse(rec), cat, basic: ['campfire', 'torch', 'bench', 'chest', 'fence', 'tent'].includes(id) });
}
function parse(s) { const o = {}; for (const kv of s.split(',')) { const [k, v] = kv.split(':'); o[k] = +v; } return o; }
for (const [out, n, rec, cat, basic] of [['bandage', 1, 'fiber:6', 'Supervivencia', 1], ['oil', 1, 'resin:2', 'Luz', 1], ['bait', 5, 'slime:1', 'Supervivencia', 1], ['potionh', 1, 'aloe:1,glowcap:1,slime:3', 'Supervivencia'], ['potione', 1, 'mint:2,honey:1', 'Supervivencia'], ['coat', 1, 'wool:3,fiber:15', 'Supervivencia'], ['glantern', 1, 'glass:2,g_bar:1,mistgem:1', 'Luz'], ['hay', 2, 'wheat:1', 'Granja'], ['hay', 1, 'fiber:8', 'Granja', 1]]) RECIPES.push({ out, n, need: parse(rec), cat, basic: !!basic });
const RCATS = ['Supervivencia', 'Luz', 'Granja', 'Suelos', 'Decoración'];
const SMELT = [['c_bar', 'c_ore:5,coal:1'], ['i_bar', 'i_ore:5,coal:1'], ['g_bar', 'g_ore:5,coal:2'], ['m_bar', 'm_ore:5,coal:3'], ['glass', 'quartz:1,coal:1'], ['coal', 'wood:6'], ['coal', 'peat:3']].map(([out, r]) => ({ out, n: 1, need: parse(r) }));
// '*fish' = cualquier pez
const COOK = [['fishgrill', '*fish:1', 1], ['fried', 'egg:1', 1], ['tea', 'mint:2,wbottle:1', 1], ['toast', 'wheat:3', 1], ['soup', 'turnip:2,milk:1'], ['stew', 'potato:2,bolete:1,leek:1'], ['salad', 'cabbage:1,tomato:1,dandelion:1'], ['sushi', '*fish:1,wheat:1,fiddle:1'], ['pie', 'pumpkin:1,egg:1,wheat:2'], ['omelette', 'egg:2,bolete:1'], ['cornsoup', 'corn:2,milk:1'], ['chili', 'chilli:2,tomato:1'], ['glowsoup', 'glowcap:2,garlic:1'], ['stew', 'potato:1,*fish:1,garlic:1']].map(([out, r, b]) => ({ out, n: 1, need: parse(r), basic: !!b }));

const DESC = { wood: 'La base de todo refugio.', oil: 'Pulsa F para encender el farol. Se rellena usándolo.', essence: 'Fragmentos de magia de la Bruma.', amanita: 'Preciosa… y venenosa.', heart: 'Late despacio. El valle respira con él.', coat: 'Llevarlo encima te protege del frío.', glantern: 'Con él en la mochila, el farol alumbra el doble y gasta la mitad.', d_cube: 'Murmura el nombre de quien lo sostiene.', d_map: 'Quien lo dibujó no había estado allí.', wbottle: 'Se rellena gratis en pozos y ríos.', peat: 'Tierra húmeda y compacta, buen combustible.', shade: 'Frío al tacto. Tiembla con la luz.' };
Object.assign(DESC, {
  axe: 'Tala árboles y parte troncos.',
  pick: 'Rompe rocas y abre vetas.',
  hoe: 'Labra la tierra para sembrar.',
  can: 'Riega los cultivos. Se llena en pozos, ríos y lagos.',
  sword: 'Para cuando la Bruma se pone pesada.',
  shovel: 'Cava donde la tierra se mueve y quita plantas.',
  rod: 'Lánzala al agua y espera a que piquen.',
  net: 'Atrapa mariposas y otros bichos. Con cariño.',
  hardwood: 'Dura y pesada. Sale de los árboles y troncos más viejos.',
  stone: 'Sirve para casi todo, salvo como almohada.',
  fiber: 'Se saca de las hierbas. Trenzada, aguanta lo que le eches.',
  clay: 'Fresca y moldeable. Aparece al cavar.',
  resin: 'Pegajosa y con olor a bosque.',
  coal: 'El alimento de los hornos.',
  hay: 'La comida preferida de vacas y ovejas.',
  wool: 'Caliente, blanda y con algún abrojo.',
  slime: 'Tiembla aunque no la toques.',
  wing: 'Fina como el papel. El dueño ya no la usa.',
  spore: 'Mejor no estornudar cerca.',
  core: 'Todavía late muy despacio.',
  glass: 'Arena que pasó mucho calor.',
  c_ore: 'Vetas naranjas en la piedra. Fúndelo en el horno.',
  i_ore: 'Pesado y frío. Fúndelo en el horno.',
  g_ore: 'Brilla incluso sin luz. Fúndelo en el horno.',
  m_ore: 'Zumba bajito si te lo acercas al oído.',
  c_bar: 'El primer metal de cualquier herrero.',
  i_bar: 'Firme, recto y sin adornos.',
  g_bar: 'Blando para armas, perfecto para presumir.',
  m_bar: 'Flota un dedo por encima de la mesa.',
  quartz: 'Transparente como el agua del deshielo.',
  amethyst: 'Dicen que ayuda a dormir sin sueños raros.',
  topaz: 'Un trozo de tarde guardado en piedra.',
  emerald: 'Verde como el Bosque Hueco por dentro.',
  ruby: 'Rojo encendido, como las brasas.',
  sapphire: 'Azul de mar en calma.',
  diamond: 'Lo más duro que verás bajo tierra.',
  mistgem: 'Se forma donde la Bruma lloró una vez.',
  dandelion: 'Sopla y pide algo.',
  violet: 'Pequeña, tímida y muy olorosa.',
  fiddle: 'Se desenrolla solo si le hablas bien.',
  garlic: 'Pica en la nariz y espanta visitas.',
  hibiscus: 'Abre al amanecer y cierra al anochecer.',
  blackberry: 'Mancha los dedos y la camisa.',
  mint: 'Refresca solo con olerla.',
  aloe: 'Su savia calma quemaduras y golpes.',
  chestnut: 'Cuidado con el erizo que la envuelve.',
  bolete: 'Carnoso y con aroma a otoño.',
  rosehip: 'Ácido, rojo y lleno de semillas.',
  snowdrop: 'La primera en asomar entre la nieve.',
  frostlily: 'Sus pétalos crujen al tocarlos.',
  holly: 'Bonito de lejos, pincha de cerca.',
  pinecone: 'Se cierra cuando va a llover.',
  shell: 'Dentro todavía suena el mar.',
  nautilus: 'Una espiral perfecta, hecha sin prisa.',
  coral: 'Un trozo de jardín del fondo.',
  glowcap: 'Alumbra lo justo para no pisarla.',
  crystalberry: 'Cruje como el hielo y sabe a uva.',
  egg: 'Recién puesto, aún tibio.',
  milk: 'Con su nata por encima.',
  truffle: 'Huele fuerte y vale más de lo que parece.',
  honey: 'Dulce, espesa y sin prisa por caer.',
  apple: 'Crujiente y brillante.',
  cherry: 'Siempre van de dos en dos.',
  orange: 'Zumo con cáscara.',
  fried: 'Con puntilla y para mojar.',
  toast: 'Pan tostado con un hilo de aceite.',
  bread: 'Corteza dura y miga tierna.',
  soup: 'Suave y humeante.',
  stew: 'Lo que pide el cuerpo tras un día en la cueva.',
  salad: 'Todo lo verde del prado en un cuenco.',
  fishgrill: 'Sal, brasa y paciencia.',
  sushi: 'Pequeños bocados del río.',
  pie: 'Huele desde la calle.',
  jam: 'Fruta del verano para el invierno.',
  cheese: 'Curado en una despensa oscura.',
  omelette: 'Jugosa por dentro.',
  cornsoup: 'Dulce y espesa.',
  tea: 'Se bebe despacio, mirando la lluvia.',
  chili: 'Primero sabe. Luego arde.',
  glowsoup: 'Te brilla la lengua un buen rato.',
  potionh: 'Sabe a cereza y a metal.',
  potione: 'Un trago y se quita el frío.',
  bandage: 'Limpio, apretado y listo.',
  bait: 'Los peces pican antes.',
  boot: 'Solo hay una. Siempre hay solo una.',
  f_carp: 'Tranquila y algo cotilla. Vive en ríos y cuevas.',
  f_trout: 'Salta más de lo que nada. Vive en el río.',
  f_perch: 'Rayada y peleona. Vive en el río.',
  f_salmon: 'Siempre va a contracorriente. Vive en el río.',
  f_pike: 'Muchos dientes y poca paciencia. Vive en el río.',
  f_catfish: 'Bigotudo y pesado. Vive en el fondo del río.',
  f_sardine: 'Nunca viaja sola. Vive en el mar.',
  f_bream: 'Brilla al girar. Vive en el mar.',
  f_tuna: 'Tira como un caballo. Vive en el mar.',
  f_puffer: 'Se enfada y se hincha. Vive en el mar.',
  f_squid: 'Te mira y te mancha. Vive en el mar.',
  f_ghost: 'Casi no se ve. Vive en el agua de las cuevas.',
  f_lava: 'Nada donde nada más puede nadar.',
  f_moon: 'Solo asoma cuando la noche está clara.',
  b_white: 'La más común, y no le importa.',
  b_mon: 'Viaja lejos y siempre vuelve.',
  b_blue: 'Un destello azul entre las hojas.',
  b_lady: 'Si cuentas sus lunares, da suerte.',
  b_beetle: 'Pulido como una piedra preciosa.',
  b_fire: 'Lleva su propio farol.',
  b_moth: 'Busca la luna y encuentra faroles.',
  b_cave: 'Tiene ocho patas y brilla con todas.',
  b_dragon: 'Frena en el aire y sigue como si nada.',
  b_snow: 'Se confunde con los copos.',
});
const CATN = { tool: 'Herramienta', seed: 'Semilla', crop: 'Cultivo', forage: 'Recolección', fish: 'Pez', bug: 'Insecto', mat: 'Material', ore: 'Metal', gem: 'Gema', art: 'Reliquia', food: 'Comida', place: 'Colocable', misc: 'Varios' };
const FORAGE = [['dandelion', 'violet', 'fiddle', 'garlic'], ['hibiscus', 'blackberry', 'mint', 'aloe'], ['chestnut', 'bolete', 'amanita', 'rosehip'], ['snowdrop', 'frostlily', 'holly', 'pinecone']];
const ARTS = Object.keys(ITEMS).filter(k => ITEMS[k].cat === 'art' && k !== 'heart');
const FISHES = { river: ['f_carp', 'f_trout', 'f_perch', 'f_salmon', 'f_pike', 'f_catfish'], sea: ['f_sardine', 'f_bream', 'f_tuna', 'f_puffer', 'f_squid'], cave: ['f_ghost', 'f_carp'], lava: ['f_lava'] };
const FDIFF = { f_carp: 1, f_sardine: 1, f_perch: 1.3, f_trout: 1.6, f_bream: 1.5, f_salmon: 2, f_pike: 2.3, f_squid: 2, f_catfish: 2.6, f_tuna: 2.7, f_puffer: 2.5, f_ghost: 2.6, f_lava: 3, f_moon: 3.4 };

/* ---- habilidades ---- */
const SKILLS = [['farm', 'Agricultura', 'can', 'cosechas dobles'], ['wood', 'Tala', 'axe', 'madera extra'], ['mine', 'Minería', 'pick', 'mineral extra'], ['fish', 'Pesca', 'rod', 'barra más grande'], ['combat', 'Combate', 'sword', 'más daño'], ['arch', 'Arqueología', 'shovel', 'mejores reliquias'], ['cook', 'Cocina', 'soup', 'platos dobles'], ['forage', 'Recolección', 'violet', 'hallazgos dobles']];
const SPELLS = [['rain', 'Lluvia menor', 3, 'Riega un área de 7×7 a tu alrededor.', '#5ab8ff'], ['heal', 'Aliento de musgo', 4, 'Recupera 50 de salud.', '#5ce07a'], ['orb', 'Orbe de luz', 3, 'Una luz te acompaña un minuto; las sombras huyen.', '#ffe07a'], ['grow', 'Pulso de vida', 8, 'Los cultivos cercanos crecen un día.', '#ff9ad0'], ['home', 'Senda a casa', 5, 'Vuelves a tu puerta al instante.', '#b98cff']];

/* ---- vecinos (h: [hora, mapa, x, y]) ---- */
const NPCS = {
  brisa: { name: 'Brisa', job: 'Tendera', look: { hair: '#ff9a4a', hs: 'twin', shirt: '#fff0e0', pants: '#e07a4a', skin: 0 }, love: ['tulip', 'honey', 'strawberry'], like: ['dandelion', 'hibiscus', 'jam', 'apple'], h: [[8, 'shop', 4, 5], [17, 'valle', 95, 28], [20, 'shop', 11, 6]], say: ['¡Bienvenida sea tu bolsa! Tengo semillas de cada estación.', 'Si pones un cartel, hasta los cofres parecen ordenados.', 'De pequeña me perdí en la Bruma. Seguí un farol hasta casa… nunca supe de quién era.', 'He guardado las mejores semillas para ti. Shh.'] },
  tobias: { name: 'Tobías', job: 'Herrero', look: { hair: '#7a4634', hs: 'short', shirt: '#6a6478', pants: '#4a3a44', skin: 2, beard: 1 }, love: ['ruby', 'i_bar', 'stew'], like: ['coal', 'c_bar', 'core', 'topaz'], h: [[8, 'smith', 5, 5], [18, 'inn', 9, 6], [22, 'smith', 8, 7]], say: ['El hierro no miente. La gente, a veces.', 'Tráeme cinco lingotes y te cambio esa chatarra por una herramienta.', 'Más allá del nivel 12 la roca está caliente. Lleva agua.', 'Mi abuelo forjó el Faro. Yo solo sé arreglar azadas. De momento.'] },
  lavanda: { name: 'Lavanda', job: 'Conservadora', look: { hair: '#a070d8', hs: 'long', shirt: '#4a5a9a', pants: '#3a3a6a', skin: 0 }, love: ['d_draco', 'o_amber', 'tea', 'violet'], like: ['a_coin', 'o_tri', 'quartz', 'b_blue'], h: [[9, 'museum', 7, 5], [18, 'valle', 100, 34], [21, 'museum', 9, 9]], say: ['El museo está casi vacío. ¿Me ayudas a llenarlo?', 'En la excavación del este aparecen piezas de Aurel cada mañana.', 'Aurel y Kaldor lucharon por algo que dormía bajo la montaña.', 'Contigo la historia deja de ser polvo.'] },
  nilo: { name: 'Nilo', job: 'Pescador', look: { hair: '#dfe6f0', hs: 'short', shirt: '#3a7ab0', pants: '#5a4a3a', skin: 1, hat: 'straw', beard: 1 }, love: ['f_moon', 'n_pearl', 'fishgrill'], like: ['shell', 'coral', 'bait', 'f_tuna'], h: [[6, 'valle', 87, 83], [12, 'valle', 78, 32], [18, 'inn', 7, 9], [22, 'valle', 88, 81]], say: ['Cuando el corcho se hunda, tira. Ni antes ni después.', 'Los peces grandes salen al amanecer y con lluvia.', 'El pez luna solo sube en las noches de Bruma.', 'El mar me quitó un barco y me dio paciencia.'] },
  mora: { name: 'Mora', job: 'Posadera', look: { hair: '#3a2430', hs: 'bun', shirt: '#e05a6a', pants: '#7a2a4a', skin: 3 }, love: ['truffle', 'cheese', 'pie'], like: ['egg', 'milk', 'tomato', 'garlic', 'bolete'], h: [[8, 'inn', 4, 4], [15, 'valle', 92, 42], [17, 'inn', 4, 4]], say: ['¡Siéntate! Nadie se enfrenta a la noche con el estómago vacío.', 'Un plato caliente vale más que un abrigo.', 'Cada receta mía viene de alguien que ya no está. Así siguen en la mesa.', 'Hay una silla con tu nombre. Literalmente, la talló Tobías.'] },
  olmo: { name: 'Olmo', job: 'Guardabosques', look: { hair: '#c8c2b8', hs: 'long', shirt: '#4a7a4a', pants: '#5a4030', skin: 1, beard: 1 }, love: ['hardwood', 'frostlily', 'honey'], like: ['bolete', 'chestnut', 'pinecone', 'fiddle'], h: [[7, 'valle', 17, 62], [13, 'valle', 40, 58], [18, 'valle', 17, 62]], say: ['Tala uno, planta dos. Así de simple.', 'Vendo animales. Pero solo a quien los acaricie a diario.', 'De noche las sombras buscan a los que no llevan luz.', 'Los cuatro guardianes de piedra despertarán si recuerdas qué amaban.'] },
  vera: { name: 'Vera', job: 'Bruja del valle', look: { hair: '#5ad8c0', hs: 'long', shirt: '#5a3a8a', pants: '#3a2a5a', skin: 0, hat: 'witch' }, love: ['mistgem', 'mistbloom', 'd_mirror'], like: ['glowcap', 'amethyst', 'shade', 'b_moth'], h: [[9, 'valle', 117, 27], [16, 'valle', 104, 20], [21, 'valle', 117, 27]], say: ['La Bruma no es mala. Está sola.', 'Cada siete noches se espesa. Enciende todo lo que tengas.', 'La esencia crece donde hubo miedo y alguien se quedó.', 'Cuando bajes al fondo, no lleves espada en el corazón.'] },
  pip: { name: 'Pip', job: 'Aprendiz de todo', look: { hair: '#ffd86a', hs: 'spiky', shirt: '#5ac86a', pants: '#4a6ab0', skin: 0, kid: 1 }, love: ['b_beetle', 'o_dino', 'pie'], like: ['b_lady', 'b_white', 'cherry', 'shell'], h: [[9, 'valle', 98, 26], [14, 'valle', 110, 64], [18, 'valle', 90, 21], [21, 'inn', 11, 8]], say: ['¡He visto una luciérnaga ENORME!', '¿Sabías que hay una roca en la cueva que te mira?', 'De mayor quiero ser arqueólogo, o dragón.', 'Eres mi persona adulta favorita.'] },
};
const BADG = ['Ah… gracias, supongo.', '¡Oh, qué detalle! Me gusta.', '¡¡Me ENCANTA!! ¿Cómo lo has sabido?'];

/* ---- guardianes: ofrendas ---- */
const GUARD = {
  g1: { name: 'Guardiana de la Siembra', need: { turnip: 3, tulip: 2, egg: 1 }, spell: 'rain' },
  g2: { name: 'Guardián del Bosque', need: { hardwood: 5, bolete: 1, honey: 1 }, spell: 'grow' },
  g3: { name: 'Guardiana de las Mareas', need: { coral: 1, f_bream: 1, nautilus: 1 }, spell: 'heal' },
  g4: { name: 'Guardián de la Montaña', need: { i_bar: 3, amethyst: 1, core: 1 }, spell: 'orb' },
};

const TIPS = ['La luz mantiene lejos a las sombras: rodea tu granja de antorchas.', 'Bebe en pozos y ríos con clic derecho.', 'En invierno ponte junto al fuego o lleva un abrigo.', 'Los cuervos comen cultivos sin espantapájaros.', 'Una X en el suelo esconde reliquias: usa la pala.', 'Come platos calientes para resistir el frío.', 'Cada séptimo día la Bruma se espesa… y deja más esencia.'];
