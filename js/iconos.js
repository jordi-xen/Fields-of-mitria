'use strict';
/* ===== Iconos de los objetos =====
   Cada mapa es un dibujo de 14×14: 1-5 color propio (sombra→luz), a-e segundo color, p-t tercero, w brillo, k oscuro */
{
  const MAPA = {
    a_cup: `.eeeeddddddc
.244444444332
.24w554444332
.24w54t444332
..2w5tst4332
..245wt44332
...24444332
....233322
.....edc
.....edc
....eeddc
...3w44433
..3444444332
..2222222222`,
    a_coin: `....345554
..3455555543
.345544445543
.354442244453
35442255224443
35424555524443
35424555524443
35442255224443
.354442244432
.345444444332
..3443333322
....222211`,
    a_circlet: `4..4.....4..4
.4.4.....4.4
.445.....544
..54.....43
.554.....433
.54.......43
.54.......43
.554.....433
..5544s4433
...454ts432
....44r433
.....333`,
    a_scepter: `.........4455
........4w5554
.......e4w5443
.......d444433
.......cd33332
.......dcd22dc
......edc.ddc
.....edc
....edc
...rsq
..edc
.edc
edc
dc`,
    k_sword: `...........455
.........4w554
........4w5543
.......4w5543
......4w5543
.....4w5543
.s..4w5543
.rsq45543
..rs5543
...rsq3
..dcqrsr
.dcb..qrs
sdb
rs`,
    a_feather: `.dc.....cd
d..c...c..d
d...c.c...d
.....q
....rsr
....344
...34w53
..344w543
..34w5443
..34w4432
..344w433
...34w43
....3443
.....2`,
    a_bracelet: `....eedde
..eddccccdd
.edc.....bdd
.dc.......bd
ts.........45
rs.........34
.dc.......bd
.edc.....bdc
..dddcccddc
...cdt5dcb
.....r4cb`,
    k_horn: `.ddddd
dkkkkkd
edddddc
.e44433
..45543
..455443
..3dddddc
...455443
...34554433..d
....3455554444
.....233444433
.......22222`,
    k_bust: `....ddedd
...de444ed
...4455443
...4k54k43
...4554443
...3454433
....34443
.....443
...3444433
..3454444332
..3455444332
...22222222
....34433
...2344332`,
    k_breast: `..44....443
.3554..4543
.355455455443
.345554454432
..3455444432
..3554354432
..3455344432
...34553443
...35443443
...34543432
...ddcddcdc
..344344332
..34.34.332`,
    k_shield: `edddddddddddc
e45554454443c
e45rr45r4443c
e4554ddd4443c
e455desed443c
e44dewsed43c
e44dessdd33c
e344dddd433c
.d3444r433c
.d344rr332c
..d344332c
...dd33cc
.....cc`,
    k_banner: `ssssssssssssr
r.q........q
..3454454432
..3454545443
..345ded5443
..34dewed443
..34deedc443
..345ddc4443
..3454544432
..3445444432
..34443.4432
..333...332
..22.....22`,
    d_draco: `.4..4
.45544....dd
3k5543...ded
455543..dedd
.44355.deded
...3545dddcd
..34554ddc.d
..3455443d
.3445t54433
.345ttt5443.3
.3444t4443323
..33.33.33332
.cccccccccccb`,
    d_tablet: `..3455555
.345444445
.34s4ss4443
.344r44s4443
.34ss4s44432
.34444444432
.34s4s4ss432
.34r4ss44432
.34444444432
.34ss44s4432
.344r4s44432
.33333333322
..2222222221`,
    d_cube: `......5
....55555
..555555555
.45555555552
.44455555222
.44k44542k22
.4k4k442k2k2
.44444422222
.344kk4k2222
.34444421222
..334442222
....34422
......2`,
    d_map: `.455..444.55
45544344354543
4554434435r443
45d44344354443
45dd434r354443
455d4c44354443
4554dc44354r43
45544c4c35rr43
4554434c354443
4554434ccs4443
455443443s4443
.3443.333.333
..33...3...3`,
    d_stone: `.....3444
...34455443
..3455w44432
.3455w4444332
.45554443r332
3455444433r322
.34444r433332
..3334r333222
...22r332221
.....222211


....qqqqqq`,
    d_mirror: `.......dddd
......d4455d
.....d455543c
.....d45w543c
.....d455432c
.....d4w4332c
......d3332c
.....dcdccc
....edc
...edc
..edc
.eds
ddc
.c`,
    d_flute: `...........45
..........455e
.........4k53e
........45543
.......4k543
......45543
.....4k543
....45543
...4k543
..dedc3
..5dc
.4553
.443`,
    d_scroll: `.eeeeeeeeeed
edcccccccccdc
.d455555443c
..45s5ss543
..4555s5543
..45ssss543
..4srwkrs43
..4srkkrs43
..45ssss443
..455555443
.eeeeeeeeeed
edcccccccccdc
.cbbbbbbbbbb`,
    o_tri: `....34443
..3455554432
.345k444k4332
.344444443332
..2.3553.2
.34425524432
..2344443322
.34425524432
..2344443322
..3425524432
...23443322
...3425243
....23432
.....333`,
    o_amber: `.....3454
...34555543
..345w555443
..35w55k5443
.345k5k5k5443
.3455kkk54433
.345kkkkk4433
.3455kkk54432
.344k5k4k4332
..3445k444332
..3344444332
...33333322
.....2222`,
    o_dino: `........4555
.......45k554
.......455533
4......4543
45....455
.44..4544.3
..44554344
...4543544.3
....434.43
....454443
....44.44
....4...43
...44..44`,
    o_fern: `..3455554443
.34555r544443
.345r5r5r4432
.3455rrr44432
.34r55r44r432
.345rrrrr4432
.3r555r444r32
.34rrrrrrr432
.3455r5444432
.34rr5rr44432
.3444r4333332
..3333333322
...22222221`,
    o_claw: `.dd
ddcd44
dccd5554
.dc45w5543
..c455w5543
...345555443
....334555443
......34455443
........344543
.........34443
..........3443
..........343
.........33
........2`,
    o_meteor: `.....3444
...34455443
..3422544443
..42245444332
.3444454r4432
.34544443s332
3445422443r32
344422144sr32
.3444443sr322
.334r4433r22
..33sr333322
...22r22221
....1111`,
    n_glass: `...3445
..34w5543
..3455443
...33332.cdd
.qrs....cdwedd
qrwtsr..cddddc
qrtssr...cccc
.qrrrq
..qqq.344
.....34w53
.....34443
......333`,
    n_comb: `...s..s..s
..34444443
.34555554443
.345w5554432
34444444444432
33333333333322
4.4.4.4.4.4.3
4.4.4.4.4.4.3
4.4.4.4.4.4.3
4.4.4.4.4.4.3
3.4.4.4.4.3.2
..3.4.4.3.2
....3.3`,
    n_bell: `.....ddc
....d..c
....dddc
....3443
...35w443
...45w443
...45w4432
...45w4432
..345w44432
..345544432
.34555444432
45555444443332
22222222222211
.....ddc`,
    heart: `..344..344
.35w5443543
.4ww554444332
45w55443443322
45554434444332
45544444443332
34544454433322
.344454433322
..3444433322
...34443322
....344322
.....3322
......2`,
    o_skull: `....34444
..34555554
.345554kk543
.3455554kk543
34555555444443
355k5544444432
34555544444332
.344444333322
..3.3.3.34432
..........332
..4.4.4.44432
..34444444332
...33333332`,
    o_rib: `.344434443444
34554555455543
.222322232232
.34..34..34.3
34..34..34..3
34..34..34..3
34..34..34.33
34..34..34.3
.34..34..343
.344.344.33
..33..33.2`,
    o_leg: `..344.443
..3554553
...35543
...35443
...34543
...kkkk
..345443
..355543
...3543
...3543
...kkk
..34554443
.3454k54k43
.3k.3k.33k`,
    o_tail: `.5
545k5
4543k454
.33.4543k45
....343k454
.....2.4543k4
.......343k45
........2.443k
...........33k4
............343
.............3`,
    o_ammon: `....344443
..3455555443
.345543334543
.354322223454
35432444323443
35324554432343
35324532432343
35432443223443
.354322233443
.345433345432
..3455544432
...34444432
.....2222`,
    o_egg: `.....344
....34553
...345w543
...35ww5443
..345w554443
..34554r4443
..3r55444433
..3455k44r32
..34kk4k4432
..3k44k4kk32
..344r443332
...34443332
....333322`,
    n_compass: `.....55
.....43
...345543
..45eeee43
.45eeeese43
.4eeeesseed3
45eeersseed43
45eeekreeed43
.4eekkeeeed3
.45ekeeeed43
..45eeeed43
...3444433
.....222`,
    n_doub: `....345554
..3455555543
.34ssssssss43
.35ssssssss43
35ssssssssss43
35skkssskkss43
35skkssskkss43
35sssskkssss43
.35ssssssss32
.344skskss432
..34skskss32
....222222`,
    n_spy: `..........eed
.........eww5d
........eew5wd
.......44eeddc
......4554dc
.....455443
....ed5443
...eedd43
..44eddc
.4554dc
455443
45443
.333
..2`,
    d_duck: `......3444
.....345554
.....45k5544
.....4555544dd
.....3455443dc
.4....344443
.454444555443
.455544455543
.345455444432
.344554443332
..33444333332
...222222222`,
    d_key: `...3444
..35..53
.35..5.43
.35.5w5.43
.34..5.43
..34..43
...34443
.....3454
......3454
.......3454.4
........345443
.........3443
........4334
.........3.3`,
    perla: `....34443
..345454543
.34545454543
.34545454543
..3434343433
..2rsttsr22
..2rwttsr2
.32rtttsr23
3443rssr3443
.34444444433
..333333333
...2222222`,
    muneca: `....ddd
...deedc
..deddddc
..dssssrc
..dksskrc
..dsssrrc
...srrr
...34443
..s44w43r
..3455443
..3444543
.344544443
.344444433
..22222222`,
    trigo: `....5...5
...454.454..5
...345.345.454
.5..4.4.4..345
454.34.43..4
345..4.4..4
.4...3.3.43
..4..4.4.3
...3.3.3.3
....rqqqr
....qrrrq
...3.3.3.3
..3..3.3..3
.2...2.2...2`,
    abrigo: `...3d...d3
..44edddc43
.4445ed43443
.44454d443443
34344d4443443
3434454443343
343445r443243
..3444d443
..3444r443
..3445d4443
.34445d4443
.34445d44443
.eedded.eddcc
.ddddd..dddc`,
    paja: `.....4554
....455443
...34544543
...34454443
...rsssssqq
..44554544433
.4554544544433
34545454454432
.334343434332
...2222222`,
    gorro: `.....eed
.....edc
...34445443
..3454454433
..4544544543
.345445445443
.344544544543
.eededdeddedc
.edeedeededdc
.dddcddcddcdc
..cccccccccc`,
    corona: `......t
.....tst
t.....4.....t
5....454....4
54...454...44
545.45445.443
5445445444443
54w5445444432
45444444444332
4r44s4t4s44r3
3444444444432
.33333333332`,
    anillo: `.....455
....45w543
....345432
.....3332
....deeddc
...de....dc
..de......dc
..d........c
..d........c
..dc......cb
...dc....cb
....dccccb
.....bbbb`,
    brote: `....345
..34554.344
..34s5434554
...3443345s3
....34c34433
......cb33
......c
......c
...bccccccb
...dddddddd
...cdddddcb
....cdddcb
....cddccb
.....bbbb`,
    crampon: `...ccdddc
...344442
...344432
...3w4432
...3w4432
...344332
...34444432
..3444544443
..34444444432
..23333333322
.ddddddddddddd
.c..c..c..c
.b..b..b..b`,
    cruasan: `.....3454
...34545543
..3454545443
.345434345443
.4543322344543
3543.....3454
454......2344
353.......343
.3.........3`,
    taza: `.cddddddddc
.d44444444dccc
.dd44ss44dd..d
.eedddddddc..d
.eedddddddc.cd
.eeddddddccdc
..edddddcc
..eddddccc
...cdddcc
.bbbccccbbb
...aaaaaa`,
    sushi: `....455
..4554443
.4554544432
.d445444332
.eed3333dc
..eeeddddc
........4554
.....455454432
....4554544432
....e44454433d
....eeedddddc
.....ddddccc`,
    gel: `......455
....445554
...45w55443
..45ww555443
.345w55w54433
.345555554433
34555544444332
34455w44444332
34444444444332
.333333333332
..2222222221`,
    alma: `.....3444
...34555443
..3455555443
..35ww5ww443
..35wk5wk433
..3444554432
..3444444433
.34433344332
.3433.333322
..33...33.22
...2....2..1`,
    ala: `3...........4
43....33...44
443..3443.345
.4433444334453
.44444444445
.345454545443
..3454545443
..344.44.343
...3...4..3
...2...3`,
    concha: `......45
....4544543
..45344534454
.4534453445344
.5345344534453
45344534453443
.3534453445343
..35345344533
...343534433
....33443333
.....34433
....2344332
....22..22`,
    tulipan: `....5..4..3
...455.44.33
...455444333
...45w544433
...45w444332
...344444332
...334443322
....3333222
.....2222
......c
..d...c...d
..dc..c..dc
...dccccdc
....bbbbb`,
    axe: `......3455
.....3444453
....23433445
....2233ed445
.....12edc344
......edc.234
.....edc..123
....edc....12
...edc
..edc
.edc
edc
dc`,
    pick: `...344555
..33444444555
....122ed44445
.......edc3344
......edc..233
.....edc....23
....edc.....23
...edc......12
..edc.......1
.edc
edc
dc`,
    hoe: `.......44555
......3ed44455
......edc23345
.....edc...234
....edc....123
...edc......12
..edc
.edc
edc
dc`,
    shovel: `..........4445
.........44452
........444532
.......4445322
......3445322
......445322
.....dc5322
....edc.22
...edc
..edc
eedc
.ede
..dee
...d`,
    sword: `...........455
..........4w53
.........4w43
........4w43
.......4w43
......4w43
.q...4w43
.rs.4w43
..rsw43
...rsq
..dcrsr
.dcb..qr
tsb
rq`,
    can: `...3443
..3....3...455
.3......3.4554
.3455543..344
.344444332.33
.4w4444332332
.4w444433332
.4w44443332
.444444332
.444443332
.344433322
..2222222`,
    rod: `...........bc
..........bc.w
.........bc..w
........bc...w
.......bc....w
......cd.....w
.....cd......w
....cd.......w
...cd........w
..343.......qr
.3445.......rs
.34c2.......q
.dc2
dc`,
    net: `.......34455
......3wswsw4
.....3wswswsw4
.....2swswsws3
.....2wswswsw3
......2wswsw3
......d22333
.....edc
....edc
...edc
..edc
.edc
edc
dc`,
    log: `..........54
.........543
....5555555544
..cc4444444443
.cddc433344443
cdeedc44444332
cdebdc43334442
cdeedc44444332
.cddc333223322
..cc2222222221
....111111111`,
    stone: `
.....4555
...44555444
..4455544333
.34555443332
.344444333322
23444333333221
23334333322221
22333322222111
.2222221111 1`,
    ore: `.....3444
...3444tt43
..344srst433
.344qrsr4333
.34433rq33tt2
33tt43333tsr2
3srst3332srq21
2rqrs33ts2qq21
2.qr322rsr211
..222222qq11
....11111`,
    bar: `

.....5555555
....54444445 3
...5444444453
..54444444532
.5555555553322
.4w44444433221
.4444444433 21
.333333333221
.22222222211`,
    brillante: `
...3455543
..345w554432
.3455w5443321
35544554433221
.2w4444333321
..3w44333221
...3w433221
....344322
.....3422
......31`,
    esmeralda: `
...34444443
..345555554 2
..45w5555432
..454333 3322
..45434433322
..45434433322
..45433333221
..43222222211
...322221 11`,
    ovalo: `
....34443
...3455443
..345ww54432
..35ww554332
..3555444332
..3454443332
..2344433322
..2334333221
...23332221
....122211`,
    hex: `
.....3453
...34455433
..44w5544332
..4w55443332
..4555443322
..4455433322
..3445433222
..3344332221
...23343221
.....2321`,
    racimo: `......5
.....w4......5
.....w42....54
....5443...543
.4..w443..5432
54..w4432.w432
543.w443254321
4432w443254321
.44354432w432
.1234443w4321
..12334354321
...122332221
....111111`,
    pez: `
......233
....2233332
3..333344443
43.33434344443
.4334343434k44
.2434343434444
.3233343334443
32.2dedededdd
2...2dddddc
.....22.22`,
    pezlargo: `

3
43......222
.43..2233333322
.443344444444k4
.34433434343444
.23332333333333
.32..22ddddddd
32
2`,
    flor: `.....345
....34554
.34.34454.45
3455.343.4554
34554rsr45543
.3443sts3443
...34rsr43
..345343543
.34554.34554
..343.c.3443
......c
..dcc.c.ccd
...cdcbccd
.....bb`,
    seta: `
....34444
..3455w5443
.34ww5544w432
.45ww544ww4332
344554444433w2
2334w44333w221
.112222222111
....bccdb
....bcddb
...bccddb
...bcddcb
....abbb`,
    sobre: `..ccccccccccb
..dedededecdb
..bbbbbbbbbba
..eddddddddcb
..edd3443ddcb
..ed345543dcb
..ed35w443dcb
..ed344432dcb
..edd2332ddcb
..eddddddddcb
..edbbbbbbdcb
..dcccccccccb
..aaaaaaaaaaa`,
    tarro: `
...bcccccdb
...bcdddddb
....aaaaaa
...34444432
..3w54444332
..4weeeeee32
..4weccdce32
..4weeeeee32
..4w44444332
..3444443322
...22222221`,
    cuenco: `

...34555443
.e3445t54432d
.de44t4454rdcb
.dde43r444ddcb
.cdeeeeeedddcb
.ccddddddddcb
..ccdddddccb
...bccccccb
....aaaaaa`,
    plato: `

.....3454
...3455443
..345t54433
..45t54t4332
.d4444544332dd
ddd33333333ddc
.eeddddddddcc
..eeeeeeddcb
....bbbbbb`,
    hoja: `...........55
........54445
......544453
....55444543
...544445443
..54445 44432
..5444544332
..4445443332
..344544332
..34433332
.223332221
.2.1111
2`,
    fruta: `.......a.cdd
......a.cdee
......abcdd
..344.a.443
.345544344432
.45ww44444332
.4ww544444332
.455544443332
.344444433322
.334444333221
..2333333221
...22322211`,
    bayas: `....cdd.ddc
.....cdedc
......cbc
....345432
...34w54432
...35w54332
..33454332443
.34533334w5432
34w5432345w432
35w54323455332
3454433234432
.23332..2222
..221`,
    raiz: `..cd.d.dc
.cdd.de.ddc
..cdcdddcd
....cbcbc
...3445433
..345w54433
..45w5444332
..4554444332
..3444443322
...eeeeddd
....eedd
.....edc
......d
.......c`,
    moneda: `
....345554
..34555555 43
..45433334543
.455345544443
.454354433443
.454344333432
.354343333432
.344333333332
..34433333322
...333322221
....22211`,
    bicho: `....k...k
.....bcb
.k..bccab..k
..k345k433k
..3455k4432
.k345wk4433k
..k455k443k
..3454k4332
.k3444k3322k
..k344k332k
...333k22
....22k1`,
    alas: `.44.......44
4554.....4554
45w54.k.45w54
35w554k455w53
.34554k45543
..3344k4433
....33k33
...344k443
..3454k4543
..3443.3443
...22...22`,
    huevo: `
.....444
....45554
...45ww554
..345w55443
..345555443
..344554433
..344444332
..233443322
...23333221
....222211`,
    botella: `
.....bcdb
.....bccb
.....2w32
....34w432
...34wwww42
...3w444432
...3weeeed2
...3weccdd2
...3weeeed2
...3w444432
...3w444432
...23333321`,
    matraz: `.....bcdb
.....bccb
......w3
......w3
.....ww42
...33www432
..3w4444432
..4w54444332
..4554444332
..4454443332
..3444433322
...333332 21
....222211`,
    carbon: `
.......455
....5534443
..5544533332
..4443443322
..33334444321
.55433455432
554443443332 1
444333333322 1
34333222222 1
.2222111 111`,
    lana: `
....4555
..455w55544
.455ww4555543
.45544335554 3
.4443455445443
345545w5534443
345535554344 3
.34434443 443
..3334443333
....22222 2`,
    heno: `
..345454545
.35454545453
qqrqqrqqrqqrq
.4545454545432
.3454545454322
.4345454543432
.3434543454322
qqrqqrqqrqqrqq
.4343434343322
.3232323232221
..212121212 1`,
    fresa: `....cd.dc
..cddedddc
...cddcdc
..34bcb4432
.345w443t432
.35w44t44332
.3t44443t332
..344t444332
..3444443t2
...34t44332
....34432
.....332`,
    queso: `

..........4555
.......4555443
....4555444433
.455544444 3a3
5555555555 333
444444a4443332
44a44444443a32
4444444a444332
34a44444443321
3333333333 21`,
    pan: `

....4555444
..4554555444 3
.455w455w45443
.45w445w445433
.454455445433 2
.44444444443 32
.3444444443322
..33333333322
...22222222`,
    bota: `...ccdddc
...bcccdb
...344442
...344432
...3w4432
...3w4432
...344332
...34444432
..3444544443
..34444444432
..23333333322
..aaaaaaaaaaa
..aa....aaaa`,
    cristal: `
..344444444 4
..3eeeeeeeed4
..3eewweeedd4
..3ewweeeddc4
..3eweeeddcc4
..3eeeeddwcc3
..3eeeddwwcc3
..3eeddwwccc3
..3eddccccc c3
..23333333333`,
    pastel: `.......qrs
......qrst
......4555s
....45555444
..4555554443
.eeeeeeddddcc
.dddddddccccb
.33333333222 2
.eeeedddddccb
.ddddddccccb
..bbbbbbbbb`
  };
  // qué dibujo y qué colores lleva cada objeto que tenía icono suelto
  const SUELTO = { a_cup: ['a_cup', '#3aa394', '#dca83c', '#d8404c'], a_coin: ['a_coin', '#e0a838'], a_circlet: ['a_circlet', '#e4b03c', 0, '#34b4c4'], a_scepter: ['a_scepter', '#2eb888', '#d8a03c', '#c8404c'], k_sword: ['k_sword', '#aab4c4', '#6a3c2c', '#c8943c'], a_feather: ['a_feather', '#3a84dc', '#8a6448', '#dca83c'], a_bracelet: ['a_bracelet', '#3a8ce0', '#dcac44', '#e04458'], k_horn: ['k_horn', '#d8c4a0', '#c8943c'], k_bust: ['k_bust', '#bcb4bc', '#4a9a54'], k_breast: ['k_breast', '#94a4ba', '#c8943c'], k_shield: ['k_shield', '#8c5a3c', '#9a9098', '#b8602c'], k_banner: ['k_banner', '#b83448', '#e4b03c', '#a8743c'], d_draco: ['d_draco', '#7f9a94', '#8a5ca0', '#d8404c'], d_tablet: ['d_tablet', '#4c465e', 0, '#a088f0'], d_cube: ['d_cube', '#a8946c'], d_map: ['d_map', '#d8c092', '#5a8a9a', '#c8404a'], d_stone: ['d_stone', '#5c5474', 0, '#a898e0'], d_mirror: ['d_mirror', '#7258b8', '#c0a4e8', '#f0d070'], d_flute: ['d_flute', '#9450c0', '#e0b040'], d_scroll: ['d_scroll', '#dcd0c8', '#a8608c', '#8a5cc8'], o_tri: ['o_tri', '#98744e'], o_amber: ['o_amber', '#e89c24'], o_dino: ['o_dino', '#cfc0a0'], o_fern: ['o_fern', '#a89c8c', 0, '#5c4c3a'], o_claw: ['o_claw', '#d0bc98', '#7a4c4a'], o_meteor: ['o_meteor', '#5c4e64', 0, '#f08838'], n_glass: ['n_glass', '#4ca8d8', '#5cbc7c', '#e88498'], n_comb: ['n_comb', '#48b0ac', 0, '#f0e4e8'], n_bell: ['n_bell', '#d89c30', '#8a5c34'], heart: ['heart', '#d84694'], o_skull: ['o_skull', '#cfc0a0'], o_rib: ['o_rib', '#cfc0a0'], o_leg: ['o_leg', '#cfc0a0'], o_tail: ['o_tail', '#cfc0a0'], o_ammon: ['o_ammon', '#b4845a'], o_egg: ['o_egg', '#b8a888', 0, '#7c6a54'], n_compass: ['n_compass', '#d49c34', '#e4dcc8', '#d83c44'], n_doub: ['n_doub', '#d8a030', 0, '#e8dcc0'], n_spy: ['n_spy', '#7c4a34', '#d8a03c'], d_duck: ['d_duck', '#ecc030', '#e47c2c'], d_key: ['d_key', '#a488cc'],
    wood: ['log', '#8c5530', '#e2b67c'], hardwood: ['log', '#5e3428', '#c07a50'], stone: ['stone', '#a69d98'], coal: ['carbon', '#474252'], wool: ['lana', '#d2c7c2'], hay: ['heno', '#dcb04a', 0, '#9a5a30'], glass: ['cristal', '#8fb4bc', '#b8e4ea'], egg: ['huevo', '#efdcc0'], milk: ['botella', '#dfe9ee', '#7fb0d8', 0, '#c8a070'], wbottle: ['botella', '#6fb4dc', '#a8dcf0', 0, '#a8714a'], n_bottle: ['botella', '#7fc4ba', '#f0dfb8', 0, '#a8714a'], potionh: ['matraz', '#cf3e4c', '#a8714a'], potione: ['matraz', '#5aa845', '#a8714a'], oil: ['matraz', '#e6a52e', '#80503a'], toast: ['pan', '#c98544'], bread: ['pan', '#c98544'], cheese: ['queso', '#edc04c', '#b8842a'], boot: ['bota', '#7c5840', '#95705a'], botasN: ['bota', '#8a5a3a', '#efe2d0'], botasV: ['bota', '#4585b4', '#dfe9f2'], strawberry: ['fresa', '#d8323e', '#4c9a4c', '#f4d88a'], cakeb: ['pastel', '#efb4cc', '#f4e4cc', '#cf3440'], azufre: ['stone', '#e2c83c'], clay: ['stone', '#c46a48'], peat: ['stone', '#6c4634'], escar: ['racimo', '#a4d8ee'], slime: ['gel', '#6cc455'], n_doll: ['muneca', '#4aa87c', '#b8703c', '#f4cfae'], n_pearl: ['perla', '#e4909c', 0, '#e2e8f4'], shell: ['concha', '#ec8f80'], wing: ['ala', '#735690'], shade: ['alma', '#5a4090'], sushi: ['sushi', '#ec7a4e', '#e8e2d6'], tea: ['taza', '#9cbc58', '#e6e4e8', '#9cbc58'], coffee: ['taza', '#5e3626', '#ece0d0', '#c89468'], hotch: ['taza', '#6a3826', '#c84656', '#fff4ec'], croiss: ['cruasan', '#d8953e'], crampon: ['crampon', '#7c5840', '#b4bccb'],
    tulip: ['tulipan', '#ee7ca8', '#4c9a4e'], icebell: ['tulipan', '#74b4e8', '#4c8a9a'], mistbloom: ['tulipan', '#a868d8', '#6a62a8'], wheat: ['trigo', '#e2b440', 0, '#a8603a'], hojad: ['hoja', '#e0a03a'], setal: ['seta', '#6284c0', '#d8d0b0'], a_crown: ['corona', '#eebc3a', 0, '#d83c50'], corona: ['corona', '#84c8ea', 0, '#e8f8ff'], gorroL: ['gorro', '#c44658', '#ece2d6'], sombr: ['paja', '#e0b45c', 0, '#c44658'], coat: ['abrigo', '#b8405c', '#ece2d6', '#e0b040'],
    aBrasa: ['anillo', '#f0642c', '#d8a03c'], aLuz: ['anillo', '#f4dc6a', '#d8a03c'], aRoca: ['anillo', '#77708c', '#a8a4b8'], aVida: ['anillo', '#d8344a', '#d8a03c'],
    t_oak: ['brote', '#58a852', '#b0683e', '#58a852'], t_pine: ['brote', '#2f8454', '#b0683e', '#2f8454'], t_sakura: ['brote', '#f0a0bc', '#b0683e', '#fff0f4'], t_appletree: ['brote', '#58a852', '#b0683e', '#e03444'], t_cherrytree: ['brote', '#4a9850', '#b0683e', '#c02040'], t_orangetree: ['brote', '#58a852', '#b0683e', '#f49030'] };
  const GEMA = { amethyst: 'hex', topaz: 'esmeralda', emerald: 'esmeralda', ruby: 'ovalo', sapphire: 'hex', diamond: 'brillante', essence: 'brillante', opal: 'ovalo', moonst: 'ovalo', onyx: 'esmeralda' };
  const MAD = '#a5683c', LAT = '#d9a03c', VER = '#4c9a4e', PLANT = {
    ore: c => ['ore', '#8f8790', 0, c], bar: c => ['bar', c], gem: (c, _, id) => [GEMA[id] || 'brillante', c], shard: c => ['racimo', c], fish: (c, b) => ['pez', c, b && b !== '#fff' ? b : '#ece2cc'], longfish: (c, b) => ['pezlargo', c, b || '#ece2cc'], flower: (c, k) => ['flor', c, VER, k || '#f2c44c'], mush: c => ['seta', c, '#e6d2ac'], bag: c => ['sobre', c, '#cfa468'],
    jar: c => ['tarro', c, '#c89a68'], bowl: (c, d) => ['cuenco', c, '#a9683c', d || '#fff'], plate: (c, d) => ['plato', c, '#dcd8e0', d || '#fff'], leaf: c => ['hoja', c], root: c => ['raiz', c, '#6aae54'], fruit: c => ['fruta', c, '#4c9a4e'], berry: c => ['bayas', c, VER], coin: c => ['moneda', c], sword: c => ['sword', c, MAD, LAT], bug: (c, d) => ['bicho', c, d || '#4a3438'], fly: c => ['alas', c]
  };
  const corto = c => c.length === 4 ? '#' + [...c.slice(1)].map(z => z + z).join('') : c;
  const gama = c => { c = corto(c); return [sh(c, -.56), sh(c, -.32), C(c), sh(c, .24), sh(c, .52)]; };
  function pinta(d, w = 16, h = 16) {
    const [m, a, b, c, tapa] = d, p = new Pix(w, h), A = gama(a), B = gama(b || '#a5683c'), D = gama(c || '#e8e4f0'), Z = tapa ? gama(tapa) : B, L = MAPA[m].split('\n');
    const an = Math.max(...L.map(l => l.replace(/ /g, '').length)), al = L.length, oy = Math.max(1, (16 - al) >> 1), ox = Math.max(1, (16 - an) >> 1);
    L.forEach((l, y) => [...l.replace(/ /g, '')].forEach((q, x) => { if (q === '.') return; const i = '12345'.indexOf(q), j = 'abcde'.indexOf(q), k = 'pqrst'.indexOf(q); p.set(x + ox, y + oy, q === 'w' ? '#fffaf0' : q === 'k' ? '#2c1a22' : i >= 0 ? A[i] : j >= 0 ? (y < 4 ? Z : B)[j] : D[k]); })); return p;
  }
  // un punto menos de saturación y contorno del color de cada pieza, más claro por donde da la luz
  const sobrio = c => { const r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255, m = r * .3 + g * .59 + b * .11, f = v => Math.round(m + (v - m) * .88); return (0xff000000 | f(b) << 16 | f(g) << 8 | f(r)) >>> 0; };
  function perfil(p) {
    const s = p.d.slice(), w = p.w, h = p.h, es = c => c && c !== OUT, at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : s[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = at(x, y); if (!c) continue; if (c !== OUT) { p.d[y * w + x] = sobrio(c); continue; } const ab = at(x, y + 1), de = at(x + 1, y), ar = at(x, y - 1), iz = at(x - 1, y), v = [ab, de, ar, iz].find(es); if (!v) { p.d[y * w + x] = C('#24130e'); continue; } p.d[y * w + x] = mix(sh(sobrio(v), es(ab) || es(de) ? -.66 : -.8), '#24130e', .35); } return p;
  }
  // luz de arriba a la izquierda para los iconos antiguos que eran manchas lisas
  const volumen = p => { const s = p.d.slice(), w = p.w; for (let y = 1; y < p.h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, c = s[i]; if (!c || c === OUT) continue; const a = s[i - w] === OUT || s[i - 1] === OUT, b = s[i + w] === OUT || s[i + 1] === OUT; if (a && !b) p.d[i] = sh(c, .2); else if (b && !a) p.d[i] = sh(c, -.2); } return p; };

  const iconPixN = iconPix; iconPix = function (id, tier = 0) {
    const it = ITEMS[id]; if (!it || it.place || id === 'carta_') return iconPixN(id, tier); let d = SUELTO[id];
    if (!d && it.cat === 'tool' && MAPA[it.icon]) d = [it.icon, ['#9a8074', '#d07c42', '#b9c3d2', '#eebc42', '#a884e8'][tier] || '#9a8074', MAD, it.icon === 'rod' ? '#c8343c' : it.icon === 'net' ? '#b8d4dc' : LAT];
    if (!d && it.icon) { const m = it.icon.match(/^([a-z]+2?):(.*)$/); if (m && PLANT[m[1]] && !it.icon.includes(';')) { const [c, b] = m[2].split(':'); d = PLANT[m[1]](c, b, id); } }
    return perfil(d ? pinta(d).outline() : volumen(iconPixN(id, tier)));
  };
  // muebles: se reducen eligiendo en cada punto un color real del dibujo, nunca una mezcla borrosa
  function mini(cv) {
    const b = bounds(cv), g = cv.getContext('2d').getImageData(b.x, b.y, b.w, b.h).data, k = Math.min(1, 15 / Math.max(b.w, b.h)), p = new Pix(16, 16), w = Math.max(1, Math.round(b.w * k)), h = Math.max(1, Math.round(b.h * k)), ox = (16 - w) >> 1, oy = (16 - h) >> 1, e = 1 / k;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const L = []; let n = 0, r = 0, v = 0, a = 0, os = 0; for (let j = Math.floor(y * e); j < Math.min(b.h, Math.max(Math.floor(y * e) + 1, Math.floor((y + 1) * e))); j++) for (let i = Math.floor(x * e); i < Math.min(b.w, Math.max(Math.floor(x * e) + 1, Math.floor((x + 1) * e))); i++) { n++; const q = (j * b.w + i) * 4; if (g[q + 3] < 120) continue; const z = [g[q], g[q + 1], g[q + 2]]; if (z[0] + z[1] + z[2] < 110) { os++; continue; } L.push(z); r += z[0]; v += z[1]; a += z[2]; }
      if (L.length + os < n * .45 || !n) continue; if (os > L.length * 1.6) { p.set(x + ox, y + oy, '#2c1a1c'); continue; } r /= L.length; v /= L.length; a /= L.length; let mj = L[0], md = 1e9; for (const z of L) { const d = (z[0] - r) ** 2 + (z[1] - v) ** 2 + (z[2] - a) ** 2; if (d < md) { md = d; mj = z; } } p.d[(y + oy) * 16 + x + ox] = (0xff000000 | mj[2] << 16 | mj[1] << 8 | mj[0]) >>> 0;
    }
    // canto oscuro en el borde interior, para que no se deshaga sobre la casilla
    const s = p.d.slice(), v = (x, y) => x < 0 || y < 0 || x > 15 || y > 15 ? 0 : s[y * 16 + x]; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = v(x, y); if (!c) continue; if (!v(x, y + 1) || !v(x + 1, y)) p.d[y * 16 + x] = sh(sobrio(c), -.5); else if (!v(x, y - 1) || !v(x - 1, y)) p.d[y * 16 + x] = sh(sobrio(c), -.3); else p.d[y * 16 + x] = sobrio(c); } return p.cv();
  }
  const iconN = icon; icon = function (id, tier = 0) { const it = ITEMS[id]; if (!it || !it.place || id === 'logs' || id.startsWith('hw_')) return iconN(id, tier); return memo('icm_' + id, () => mini(iconPix(id, tier).c)); };

}
