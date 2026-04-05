import { useState, useMemo, useEffect, useRef } from "react";

/* ═══ ENGINE ═══ */
function cft(bm,rt,rp,at,ap){return Math.round(bm*Math.pow(2,(rt-at)/10)*(rp/ap))}
function ft(m){if(m<60)return`${m} min`;const h=Math.floor(m/60),r=m%60;return r?`${h}h ${r}min`:`${h}h`}
function fr(m){return`${ft(Math.round(m*.85))} — ${ft(Math.round(m*1.15))}`}
function lerp(x,a,b,c,d){return c+((x-a)/(b-a))*(d-c)}
function ib(w,t){if(w<=t[0].w)return{temp:t[0].t,time:t[0].m};if(w>=t[t.length-1].w)return{temp:t[t.length-1].t,time:t[t.length-1].m};for(let i=0;i<t.length-1;i++)if(w>=t[i].w&&w<=t[i+1].w)return{temp:Math.round(lerp(w,t[i].w,t[i+1].w,t[i].t,t[i+1].t)),time:Math.round(lerp(w,t[i].w,t[i+1].w,t[i].m,t[i+1].m))};return{temp:t[0].t,time:t[0].m}}
const r1=n=>Math.round(n*10)/10;

/* ═══ BAKING CURVES ═══ */
const BK={
  panettone:{table:[{w:100,t:175,m:16},{w:250,t:170,m:25},{w:500,t:165,m:38},{w:750,t:165,m:45},{w:1000,t:160,m:52},{w:1500,t:155,m:62},{w:2000,t:150,m:72}],ti:94,v:false,modo:"Statico",fi:null,note:"Parte bassa. Alluminio se scurisce. Capovolgere subito."},
  pandoro:{table:[{w:500,t:170,m:35},{w:750,t:165,m:42},{w:1000,t:160,m:50},{w:1500,t:155,m:60}],ti:94,v:false,modo:"Statico",fi:null,note:"Stampo a stella conduce bene. Capovolgere subito."},
  pane:{table:[{w:200,t:240,m:22},{w:350,t:235,m:28},{w:500,t:230,m:35},{w:750,t:225,m:40},{w:1000,t:220,m:48},{w:1500,t:215,m:55},{w:2000,t:210,m:65}],ti:96,v:true,modo:"Statico con vapore",fi:"Primi 10-15 min con vapore, poi a secco.",note:"Ultimi 5 min a fessura per croccantezza."},
  baguette:{table:[{w:200,t:245,m:18},{w:250,t:240,m:22},{w:350,t:235,m:26},{w:500,t:230,m:30}],ti:96,v:true,modo:"Statico con vapore",fi:"Forte vapore iniziale (10 min), poi a secco.",note:"Suono 'vuoto' battendo sotto = cotta."},
  brioche:{table:[{w:40,t:185,m:12},{w:80,t:180,m:16},{w:120,t:180,m:20},{w:200,t:175,m:24},{w:350,t:170,m:30},{w:500,t:165,m:38}],ti:88,v:false,modo:"Statico o ventilato (-10°C)",fi:null,note:"Dorare con uovo. Alluminio se scurisce."},
  baba:{table:[{w:30,t:190,m:10},{w:60,t:185,m:14},{w:120,t:180,m:20},{w:300,t:175,m:28},{w:500,t:170,m:35}],ti:90,v:false,modo:"Statico",fi:null,note:"Ben dorato e asciutto prima della bagna."},
  casatiello:{table:[{w:500,t:180,m:40},{w:750,t:175,m:50},{w:1000,t:170,m:60},{w:1500,t:165,m:70}],ti:90,v:false,modo:"Statico",fi:null,note:"Le uova col guscio devono cuocere."},
};

/* ═══ TECHNIQUES ═══ */
const TK={
  lievito_fresco:{label:"Lievito birra fresco",short:"Birra fresco",step:.05,note:"Secco = 1/3 del fresco"},
  lievito_secco:{label:"Lievito birra secco",short:"Birra secco",step:.02,note:"Equivale a 3× fresco"},
  lievito_madre:{label:"Lievito madre solido",short:"LM solido",step:1,note:"Li.Co.Li: raddoppiare dose, ridurre acqua"},
  biga:{label:"Biga",short:"Biga",step:5,note:"Biga: 45% idratazione, 1% lievito sulla farina biga"},
  poolish:{label:"Poolish",short:"Poolish",step:5,note:"Poolish: 100% idratazione"},
};

/* ═══ 24 PRODUCTS ═══ */
const P={
  pizza_napoletana:{name:"Pizza Napoletana",cat:"salato",icon:"🍕",dp:4,dw:250,tdi:24,fr:8,
    rec:{farina:{p:100,l:"Farina W280-320",u:"g"},acqua:{p:65,l:"Acqua",u:"ml"},sale:{p:2.5,l:"Sale",u:"g"},lievito:{p:0.2,l:"Lievito",u:"g"},olio:{p:2,l:"Olio EVO",u:"ml"}},
    tec:[{id:"lievito_fresco",dp:.2,rt:22,ph:[{n:"Puntata",b:240},{n:"Appretto",b:360}],co:{t:4,ph:[{n:"Puntata frigo",b:60},{n:"Maturazione frigo",b:2880},{n:"Appretto TA",b:120}]}},{id:"poolish",dp:40,rt:22,pf:{n:"Poolish",b:720,rt:22,yp:.1},ph:[{n:"Puntata",b:120},{n:"Appretto",b:240}]},{id:"biga",dp:50,rt:22,pf:{n:"Biga",b:960,rt:18,yp:1},ph:[{n:"Puntata",b:60},{n:"Appretto",b:240}]}],
    forma:["Rovesciare l'impasto su piano infarinato senza sgonfiare la massa.","Con il tarocco (raschietto), porzionare panetti del peso desiderato.","Pirlare a coppa: trascinare il panetto verso di sé con le mani a coppa, ruotandolo per creare tensione superficiale.","Disporre in cassetta (contenitore chiuso) o su teglia con semola, coprire con telo umido o pellicola.","Stesura: premere dal centro verso l'esterno con i polpastrelli lasciando il cornicione. Passare il disco sulle nocche dei pugni e allargare per gravità."],
    note:"Tipo 0/00, W 280-320, proteine 11-13%.",
    cot:{type:"fixed",sc:[{l:"Forno a legna",t:"450-500",tm:"60-90 sec",n:"Girare a metà."},{l:"Forno domestico",t:"250+grill",tm:"5-7 min",n:"Pietra refrattaria 45 min."},{l:"Ooni",t:"400-450",tm:"90-120 sec",n:"Ruotare spesso."}]}},
  pizza_fritta:{name:"Pizza Fritta",cat:"salato",icon:"🍳",dp:6,dw:200,tdi:24,fr:8,
    rec:{farina:{p:100,l:"Farina W260-300",u:"g"},acqua:{p:62,l:"Acqua",u:"ml"},sale:{p:2.5,l:"Sale",u:"g"},lievito:{p:.5,l:"Lievito",u:"g"},strutto:{p:3,l:"Strutto",u:"g"}},
    tec:[{id:"lievito_fresco",dp:.5,rt:24,ph:[{n:"Puntata",b:180},{n:"Appretto",b:120}]}],
    forma:["Porzionare e pirlare ogni pezzo creando tensione superficiale. Coprire e far rilassare 15 min.","Con il mattarello, stendere ogni panetto a disco di 20-25 cm su piano leggermente infarinato.","Farcire solo metà disco con ricotta, cicoli e provola a cubetti, lasciando 1 cm di bordo libero.","Ripiegare a mezzaluna e sigillare bene premendo i bordi con la forchetta.","Friggere in olio abbondante (170-180°C): il pezzo deve galleggiare e gonfiarsi subito. 2-3 min per lato fino a doratura."],
    note:"Montanaro (aperto): friggere senza farcitura, condire dopo.",
    cot:{type:"fixed",sc:[{l:"Frittura",t:"170-180",tm:"2-3 min/lato",n:"Deve galleggiare e gonfiarsi subito."}]}},
  pinsa_romana:{name:"Pinsa Romana",cat:"salato",icon:"🫠",dp:4,dw:250,tdi:22,fr:8,
    rec:{farina_grano:{p:70,l:"Farina grano W300-340",u:"g"},farina_riso:{p:20,l:"Farina di riso",u:"g"},farina_soia:{p:10,l:"Farina di soia",u:"g"},acqua:{p:80,l:"Acqua",u:"ml"},sale:{p:2.5,l:"Sale",u:"g"},lievito:{p:.1,l:"Lievito",u:"g"},olio:{p:3,l:"Olio EVO",u:"ml"}},
    tec:[{id:"lievito_fresco",dp:.1,rt:22,ph:[{n:"Puntata breve",b:30}],co:{t:4,ph:[{n:"Maturazione frigo 24-72h",b:2880},{n:"Ripresa TA",b:120}]}},{id:"lievito_madre",dp:15,rt:24,ph:[{n:"Puntata",b:120}],co:{t:4,ph:[{n:"Maturazione frigo",b:2880},{n:"Ripresa TA",b:120}]}}],
    forma:["NON usare il mattarello — la pinsa si stende solo con le dita per preservare l'alveolatura.","Ungere bene le mani e il piano di lavoro con olio EVO.","Partire dal centro e spingere verso l'esterno con i polpastrelli, allargando gradualmente.","Dare la forma ovale/irregolare tipica della pinsa (non circolare come la pizza).","Trasferire su pala cosparsa di semola rimacinata. Condire e infornare rapidamente."],
    note:"Mix 3 farine: riso=croccantezza, soia=leggerezza. Maturazione 24-72h.",
    cot:{type:"fixed",sc:[{l:"Forno domestico",t:"250-280",tm:"7-10 min",n:"Pietra. Pre-cuocere base 4 min."},{l:"Forno a legna",t:"380-420",tm:"2-3 min",n:"Più bassa della napoletana."}]}},
  pizza_teglia:{name:"Pizza in Teglia",cat:"salato",icon:"🫓",dp:1,dw:900,tdi:24,fr:8,
    rec:{farina:{p:100,l:"Farina W320-380",u:"g"},acqua:{p:80,l:"Acqua",u:"ml"},sale:{p:2.5,l:"Sale",u:"g"},lievito:{p:.3,l:"Lievito",u:"g"},olio:{p:5,l:"Olio EVO",u:"ml"},malto:{p:1,l:"Malto",u:"g"}},
    tec:[{id:"lievito_fresco",dp:.3,rt:24,ph:[{n:"Puntata",b:60}],co:{t:4,ph:[{n:"Maturazione frigo",b:1440},{n:"Ripresa TA",b:120},{n:"Appretto teglia",b:45}]}},{id:"biga",dp:50,rt:24,pf:{n:"Biga",b:960,rt:18,yp:1},ph:[{n:"Puntata",b:60},{n:"Appretto teglia",b:45}]}],
    forma:["Ungere la teglia (ideale: teglia blu in ferro) con olio EVO abbondante.","Versare l'impasto e stendere con le dita unte d'olio, partendo dal centro.","Se l'impasto si ritira, coprire con pellicola e far riposare 15 min per rilassare il glutine.","Ripetere la stesura 2-3 volte con pause, fino a coprire tutta la teglia uniformemente.","Coprire e lasciar lievitare in teglia 30-60 min fino a raddoppio. Condire prima di infornare."],
    note:"Acqua in 2-3 fasi. Teglia blu ideale.",
    cot:{type:"fixed",sc:[{l:"Forno domestico",t:"250-280",tm:"15-20 min",n:"Bassa 10 min, poi alta."}]}},
  pane_casareccio:{name:"Pane Casareccio",cat:"salato",icon:"🍞",dp:2,dw:500,tdi:25,fr:10,
    rec:{farina:{p:100,l:"Farina tipo 1/2, W260-300",u:"g"},acqua:{p:68,l:"Acqua",u:"ml"},sale:{p:2,l:"Sale",u:"g"},lievito:{p:20,l:"Lievito",u:"g"}},
    tec:[{id:"lievito_madre",dp:20,rt:26,ph:[{n:"Puntata con pieghe",b:300},{n:"Appretto banneton",b:120}],co:{t:4,ph:[{n:"Puntata breve",b:60},{n:"Appretto frigo",b:720},{n:"Ripresa",b:30}]},nt:"Rinfrescare LM 4-6h prima."},{id:"lievito_fresco",dp:1,rt:25,ph:[{n:"Puntata",b:120},{n:"Appretto",b:90}]},{id:"biga",dp:50,rt:25,pf:{n:"Biga",b:960,rt:18,yp:1},ph:[{n:"Puntata",b:60},{n:"Appretto",b:90}]}],
    forma:["Rovesciare l'impasto su piano ben infarinato con semola o farina di riso.","Eseguire serie di pieghe a lettera: piegare 1/3 da destra verso centro, poi 1/3 da sinistra sopra. Ruotare 90° e ripetere.","Pausa panca 20 min coperto con telo: il glutine si rilassa e facilita la formatura.","Formatura tonda: tirare i lembi verso il centro e capovolgere. Trascinare verso di sé sul piano per creare tensione superficiale sulla pelle. Per filone: arrotolare stretto da un lato lungo.","Adagiare nel banneton (cestino da lievitazione) infarinato, con la chiusura verso l'alto. Coprire con telo."],note:"Con LM sapore più complesso.",cot:{type:"curve",curve:"pane"}},
  pane_altamura:{name:"Pane di Altamura",cat:"salato",icon:"🌾",dp:2,dw:500,tdi:25,fr:10,
    rec:{farina:{p:100,l:"Semola rimacinata grano duro",u:"g"},acqua:{p:65,l:"Acqua",u:"ml"},sale:{p:2,l:"Sale",u:"g"},lievito:{p:20,l:"Lievito",u:"g"}},
    tec:[{id:"lievito_madre",dp:20,rt:26,ph:[{n:"Puntata",b:300},{n:"Pausa panca",b:30},{n:"Appretto",b:120}],nt:"Tradizionalmente solo LM."},{id:"lievito_fresco",dp:1.5,rt:25,ph:[{n:"Puntata",b:120},{n:"Appretto",b:90}]}],
    forma:["Rovesciare l'impasto su piano cosparso di semola rimacinata.","Eseguire pieghe a lettera: piegare 1/3 destro verso centro, 1/3 sinistro sopra. Ruotare 90° e ripetere.","Coprire con telo e far riposare 30 min su piano.","Forma cappello del prete (tradizionale): piegare un lembo largo verso il centro e premere con l'avambraccio per sigillare. Oppure pirlare a pagnotta tonda per ottenere una forma alta.","Adagiare su asse di legno con semola, chiusura verso l'alto. Coprire con telo di lino."],note:"Semola DOP. Colore giallo, mollica ambrata.",cot:{type:"curve",curve:"pane"}},
  baguette:{name:"Baguette",cat:"salato",icon:"🥖",dp:4,dw:300,tdi:24,fr:8,
    rec:{farina:{p:100,l:"Farina T65 o W280-300",u:"g"},acqua:{p:70,l:"Acqua",u:"ml"},sale:{p:2,l:"Sale",u:"g"},lievito:{p:0.5,l:"Lievito",u:"g"},malto:{p:0.5,l:"Malto diastasico",u:"g"}},
    tec:[{id:"lievito_fresco",dp:.5,rt:24,ph:[{n:"Pointage",b:150},{n:"Détente",b:20},{n:"Apprêt",b:60}]},{id:"poolish",dp:40,rt:24,pf:{n:"Poolish 12h",b:720,rt:20,yp:.05},ph:[{n:"Pointage",b:90},{n:"Détente",b:20},{n:"Apprêt",b:50}],nt:"Alveolatura aperta e crosta fine."},{id:"lievito_madre",dp:20,rt:26,ph:[{n:"Pointage",b:300},{n:"Détente",b:20},{n:"Apprêt",b:90}]}],
    forma:["Pre-formatura: piegare a lettera, arrotondare e far riposare 20 min coperto con telo (détente).","Piegare il lato lungo verso il centro in 2 fasi successive, premendo leggermente con i polpastrelli.","Sigillare la chiusura con il palmo della mano, premendo lungo tutta la lunghezza.","Allungare rullando avanti e indietro con le mani aperte, applicando più pressione ai bordi per affilare le punte.","Lunghezza finale 50-60 cm, diametro uniforme.","Adagiare su couche (telo di lino) ben infarinata, con la chiusura verso il basso. Creare pieghe nel telo tra un pezzo e l'altro.","Prima di infornare, incidere le grigne con lama (grignette) a 45°, tagli sovrapposti di 1/3, profondità 5 mm."],note:"Vapore nei primi 10 min essenziale per la crosta.",cot:{type:"curve",curve:"baguette"}},
  focaccia_genovese:{name:"Focaccia Genovese",cat:"salato",icon:"🫒",dp:1,dw:800,tdi:24,fr:8,
    rec:{farina:{p:100,l:"Farina W280-320",u:"g"},acqua:{p:75,l:"Acqua",u:"ml"},sale:{p:2.5,l:"Sale",u:"g"},lievito:{p:1,l:"Lievito",u:"g"},olio:{p:8,l:"Olio EVO",u:"ml"},malto:{p:.5,l:"Malto",u:"g"}},
    tec:[{id:"lievito_fresco",dp:1,rt:24,ph:[{n:"Puntata",b:60}],co:{t:4,ph:[{n:"Maturazione frigo",b:960},{n:"Appretto teglia",b:120}]}},{id:"poolish",dp:40,rt:24,pf:{n:"Poolish",b:720,rt:22,yp:.1},ph:[{n:"Puntata",b:60},{n:"Appretto teglia",b:90}]}],
    forma:["Ungere generosamente una teglia rettangolare (30×40 cm circa) con olio EVO.","Versare l'impasto nella teglia e stendere con le dita unte d'olio, partendo dal centro verso i bordi.","Se si ritira, coprire con pellicola e far riposare 15 min, poi ripetere.","Preparare la salamoia: emulsionare 3 cucchiai di olio EVO + 3 cucchiai di acqua + sale grosso.","Con le dita unte, premere fossette profonde fino al fondo della teglia su tutta la superficie.","Versare la salamoia uniformemente nelle fossette. Infornare subito."],note:"La salamoia = crosta dorata.",cot:{type:"fixed",sc:[{l:"Forno",t:"220-230",tm:"18-22 min",n:"Centro forno."}]}},
  focaccia_barese:{name:"Focaccia Barese",cat:"salato",icon:"🍅",dp:1,dw:900,tdi:24,fr:8,
    rec:{farina:{p:60,l:"Semola rimacinata",u:"g"},farina2:{p:40,l:"Farina 00 W260",u:"g"},acqua:{p:70,l:"Acqua",u:"ml"},sale:{p:2,l:"Sale",u:"g"},lievito:{p:1,l:"Lievito",u:"g"},olio:{p:8,l:"Olio EVO",u:"ml"},patate:{p:30,l:"Patate lesse schiacciate",u:"g"}},
    tec:[{id:"lievito_fresco",dp:1,rt:24,ph:[{n:"Puntata",b:90},{n:"Appretto teglia",b:60}]},{id:"lievito_madre",dp:20,rt:26,ph:[{n:"Puntata",b:240},{n:"Appretto teglia",b:90}]}],
    forma:["Lessare le patate, sbucciarle e schiacciarle con lo schiacciapatate ancora calde. Incorporarle nell'impasto durante la fase di impastamento.","Ungere una teglia tonda in alluminio (diametro 30-35 cm) con olio EVO abbondante.","Stendere l'impasto nella teglia con le dita unte, dal centro verso i bordi.","Condire PRIMA della lievitazione: pomodorini ciliegino tagliati a metà (parte tagliata verso l'alto), olive baresane, origano.","Irrorare con olio EVO abbondante su tutta la superficie.","Coprire e lasciar lievitare 60 min in teglia prima di infornare."],note:"Patate=morbidezza. Teglia tonda in alluminio.",cot:{type:"fixed",sc:[{l:"Forno",t:"220-240",tm:"25-30 min",n:"Bassa poi centro."}]}},
  ciabatta:{name:"Ciabatta",cat:"salato",icon:"🥖",dp:4,dw:250,tdi:24,fr:8,
    rec:{farina:{p:100,l:"Farina W300-340",u:"g"},acqua:{p:80,l:"Acqua",u:"ml"},sale:{p:2,l:"Sale",u:"g"},lievito:{p:1.5,l:"Lievito",u:"g"},olio:{p:3,l:"Olio EVO",u:"ml"},malto:{p:1,l:"Malto",u:"g"}},
    tec:[{id:"biga",dp:50,rt:24,pf:{n:"Biga",b:1020,rt:18,yp:1},ph:[{n:"Puntata",b:90},{n:"Appretto",b:35}],nt:"Metodo tradizionale."},{id:"poolish",dp:40,rt:24,pf:{n:"Poolish",b:720,rt:22,yp:.1},ph:[{n:"Puntata",b:90},{n:"Appretto",b:35}]},{id:"lievito_fresco",dp:1.5,rt:24,ph:[{n:"Puntata con pieghe",b:150},{n:"Appretto",b:35}]}],
    forma:["Rovesciare l'impasto su piano BEN infarinato con farina di riso o semola. L'impasto è molto idratato e appiccicoso.","NON sgonfiare: maneggiare con delicatezza per preservare l'alveolatura.","Con il tarocco infarinato, tagliare rettangoli del peso desiderato con un taglio deciso.","Eseguire stretch & fold a 3: allungare delicatamente il pezzo e ripiegare a portafoglio in tre strati.","Adagiare su tela di lino (couche) infarinata, chiusura verso il basso.","Trasferire su pietra refrattaria preriscaldata con l'aiuto di una pala. Vapore abbondante nei primi 10 min."],note:"Solo fino a incordatura.",cot:{type:"curve",curve:"pane"}},
  grissini:{name:"Grissini",cat:"salato",icon:"📏",dp:30,dw:20,tdi:24,fr:8,
    rec:{farina:{p:100,l:"Farina W220-260",u:"g"},acqua:{p:45,l:"Acqua",u:"ml"},olio:{p:10,l:"Olio EVO",u:"ml"},sale:{p:2,l:"Sale",u:"g"},lievito:{p:2,l:"Lievito",u:"g"},malto:{p:1,l:"Malto",u:"g"}},
    tec:[{id:"lievito_fresco",dp:2,rt:24,ph:[{n:"Lievitazione unica",b:90}]}],
    forma:["Con il mattarello, stendere l'impasto a rettangolo di circa 1 cm di spessore su piano leggermente oliato.","Con rotella o coltello, tagliare strisce larghe 1-1.5 cm.","Prendere ogni striscia per le estremità e stirare delicatamente, torcendo leggermente (rubatà). Lunghezza finale 25-30 cm.","Disporre su teglia rivestita di carta forno, distanziati di 2 cm. Volendo, spennellare con olio e cospargere di sesamo, rosmarino o sale grosso."],note:"Rubatà: arrotolare. Varianti: sesamo, rosmarino, olive.",cot:{type:"fixed",sc:[{l:"Forno",t:"200",tm:"12-15 min",n:"Doratura uniforme."}]}},
  casatiello:{name:"Casatiello",cat:"salato",icon:"🥚",dp:1,dw:1200,tdi:24,fr:10,
    rec:{farina:{p:100,l:"Farina W280-320",u:"g"},acqua:{p:35,l:"Acqua",u:"ml"},uova:{p:15,l:"Uova (impasto)",u:"g"},strutto:{p:20,l:"Strutto",u:"g"},sale:{p:2,l:"Sale",u:"g"},pepe:{p:.5,l:"Pepe nero",u:"g"},lievito:{p:3,l:"Lievito",u:"g"},pecorino:{p:15,l:"Pecorino",u:"g"},salame:{p:15,l:"Salame napoli",u:"g"},provola:{p:15,l:"Provola",u:"g"},uova_guscio:{p:0,l:"4 uova col guscio (decoro)",u:""}},
    tec:[{id:"lievito_fresco",dp:3,rt:24,ph:[{n:"Puntata",b:120},{n:"Appretto stampo",b:180}]},{id:"lievito_madre",dp:25,rt:26,ph:[{n:"Puntata",b:300},{n:"Appretto stampo",b:240}],nt:"Più digeribile e aromatico."}],
    forma:["Impastare a mano o in planetaria con gancio: farina, acqua, uova e strutto ammorbidito. Aggiungere pecorino grattugiato e pepe nero a fine impasto.","Con il mattarello, stendere l'impasto a rettangolo grande (circa 40×30 cm) su piano leggermente unto.","Distribuire salame napoletano a cubetti e provola a dadini su tutta la superficie, lasciando 2 cm di bordo.","Arrotolare stretto dal lato lungo, come un rotolo, sigillando bene la chiusura.","Ungere uno stampo ad anello (o stampo da ciambella, diametro 24-26 cm) con strutto.","Disporre il rotolo nello stampo a ciambella, unendo le estremità e sigillando bene la giuntura.","Incastrare 4 uova col guscio (lavate) a croce sulla superficie, fissandole con strisce di impasto incrociate.","Coprire con pellicola e lasciar lievitare fino a superare il bordo dello stampo (2-3 ore)."],note:"Pasquale napoletano. Tortano = senza uova sopra. Strutto sostituibile con burro.",cot:{type:"curve",curve:"casatiello"}},
  panettone_salato:{name:"Panett. Gastron.",cat:"salato",icon:"🧀",dp:1,dw:1000,tdi:26,fr:12,
    rec:{farina:{p:100,l:"Farina W350-380",u:"g"},burro:{p:25,l:"Burro",u:"g"},tuorli:{p:20,l:"Tuorli",u:"g"},acqua:{p:25,l:"Acqua",u:"ml"},sale:{p:2,l:"Sale",u:"g"},lievito:{p:30,l:"Lievito",u:"g"},parmigiano:{p:8,l:"Parmigiano",u:"g"},prosciutto:{p:10,l:"Prosciutto cotto",u:"g"},provola:{p:8,l:"Provola affum.",u:"g"},olive:{p:5,l:"Olive verdi",u:"g"},pepe:{p:.3,l:"Pepe nero",u:"g"}},
    tec:[{id:"lievito_madre",dp:30,rt:28,ph:[{n:"1° impasto",b:720},{n:"2° impasto",b:420}],nt:"Come panettone dolce. LM triplicante 4h."},{id:"lievito_fresco",dp:3,rt:26,ph:[{n:"Puntata",b:120},{n:"Appretto",b:240}],nt:"Versione semplificata, impasto singolo."}],
    forma:["CON LIEVITO MADRE: doppio impasto in planetaria con gancio. 1° impasto: farina, acqua, LM, metà tuorli. Incordare (l'impasto si stacca dal bordo), aggiungere burro a pomata a pezzetti. 2° impasto: aggiungere il resto degli ingredienti.","Incorporare la farcitura (prosciutto, provola, olive, parmigiano, pepe) a fine impasto, a bassa velocità o a mano, senza scaldare.","CON LIEVITO DI BIRRA: impasto unico in planetaria. Aggiungere burro a pomata dopo l'incordatura. Farcitura a fine.","Pirlare con tensione: formare una palla liscia trascinandola sul piano con le mani a coppa, creando tensione sulla superficie.","Adagiare nel pirottino di carta (stampo da panettone). L'impasto deve arrivare a 2 cm sotto il bordo.","Scarpare: incidere una croce sulla sommità con una lametta. Deporre una nocciola di burro al centro.","Dopo cottura, capovolgere SUBITO infilzando con 2 ferri da calza alla base. Far raffreddare capovolto 8-12 ore."],note:"Farcitura 25-30% sulla farina. Varianti: pistacchio+mortadella, 'nduja+provola.",cot:{type:"curve",curve:"panettone"}},
  panettone:{name:"Panettone",cat:"dolce",icon:"🎄",dp:2,dw:1000,tdi:26,fr:12,
    rec:{farina:{p:100,l:"Farina W380-400",u:"g"},burro:{p:40,l:"Burro",u:"g"},zucchero:{p:22,l:"Zucchero",u:"g"},tuorli:{p:25,l:"Tuorli",u:"g"},acqua:{p:20,l:"Acqua/latte",u:"ml"},sale:{p:1,l:"Sale",u:"g"},lievito:{p:30,l:"Lievito madre",u:"g"},uvetta:{p:20,l:"Uvetta",u:"g"},canditi:{p:15,l:"Canditi",u:"g"},vaniglia:{p:.5,l:"Vaniglia",u:"g"},miele:{p:3,l:"Miele",u:"g"}},
    tec:[{id:"lievito_madre",dp:30,rt:28,ph:[{n:"1° impasto",b:720},{n:"2° impasto",b:420}],nt:"LM triplicante 4h. Rinfrescare 3×. Cella 26-28°C."}],
    forma:["1° IMPASTO in planetaria con gancio (vel. 1→2): farina, acqua, LM rinfrescato, metà zucchero, metà tuorli. Impastare fino a incordatura completa (l'impasto si stacca dalle pareti e forma velo sottile). Aggiungere burro a pomata in 3-4 pezzetti.","Far triplicare di volume in cella di lievitazione (26-28°C) o forno spento con luce accesa — circa 10-12 ore.","2° IMPASTO: aggiungere al primo il resto di zucchero, tuorli, sale, miele, vaniglia. Incordare nuovamente fino al velo.","Aggiungere burro a pomata in 3 fasi, aspettando che sia assorbito prima di aggiungerne altro.","Incorporare uvetta (ammollata e strizzata) e canditi a bassa velocità o a mano, senza scaldare l'impasto.","Puntata breve 30-40 min. Poi pirlare con forza: formare palla liscia e tesa trascinandola sul piano con le mani a coppa.","In pirottini di carta, l'impasto deve arrivare a 2 cm sotto il bordo. Coprire, lievitare fino al bordo.","Scarpare: incidere una croce con lametta. Deporre una nocciola di burro al centro del taglio.","Dopo cottura, CAPOVOLGERE SUBITO infilzando 2 ferri da calza alla base. Far raffreddare capovolto 8-12 ore per evitare che collassi."],note:"Cella o forno spento con luce accesa.",cot:{type:"curve",curve:"panettone"}},
  pandoro:{name:"Pandoro",cat:"dolce",icon:"⭐",dp:1,dw:1000,tdi:26,fr:12,
    rec:{farina:{p:100,l:"Farina W380-420",u:"g"},burro:{p:50,l:"Burro",u:"g"},zucchero:{p:25,l:"Zucchero",u:"g"},tuorli:{p:30,l:"Tuorli",u:"g"},acqua:{p:15,l:"Acqua",u:"ml"},sale:{p:.8,l:"Sale",u:"g"},lievito:{p:30,l:"Lievito madre",u:"g"},vaniglia:{p:1,l:"Vaniglia",u:"g"},miele:{p:3,l:"Miele",u:"g"},burro_cacao:{p:2,l:"Burro di cacao",u:"g"}},
    tec:[{id:"lievito_madre",dp:30,rt:28,ph:[{n:"1° impasto",b:720},{n:"2° impasto",b:480}],nt:"Più impegnativo per alto burro. LM triplicante 3.5h."}],
    forma:["1° IMPASTO in planetaria con gancio (vel. 1→2): farina, acqua, LM, metà zucchero, tuorli. Incordare fino al velo. Aggiungere metà burro a pomata in pezzetti.","Far triplicare in cella (26-28°C) — circa 10-12 ore. Il pandoro richiede LM molto forte (triplicante in 3.5 ore).","2° IMPASTO: aggiungere il resto di zucchero, vaniglia, miele. Incordare a fondo — l'impasto deve essere molto liscio ed elastico.","Aggiungere burro e burro di cacao a pomata in 3-4 fasi, aspettando completo assorbimento tra una e l'altra.","Puntata breve 30 min. Pirlare stretto con decisione: il pandoro richiede alveolatura fine e regolare (diversa dal panettone).","Imburrare lo stampo a stella con burro morbido, spolverare con farina. Inserire l'impasto pirlato.","L'impasto deve arrivare a 2 cm sotto il bordo. NON scarpare (la sommità deve restare liscia).","Dopo cottura, capovolgere subito con 2 ferri da calza. Raffreddare capovolto. Spolverare con zucchero a velo prima di servire."],note:"Più burro del panettone = maglia più delicata.",cot:{type:"curve",curve:"pandoro"}},
  veneziana:{name:"Veneziana",cat:"dolce",icon:"✨",dp:2,dw:750,tdi:26,fr:12,
    rec:{farina:{p:100,l:"Farina W380-400",u:"g"},burro:{p:35,l:"Burro",u:"g"},zucchero:{p:22,l:"Zucchero",u:"g"},tuorli:{p:25,l:"Tuorli",u:"g"},acqua:{p:20,l:"Acqua/latte",u:"ml"},sale:{p:1,l:"Sale",u:"g"},lievito:{p:30,l:"Lievito madre",u:"g"},vaniglia:{p:1,l:"Vaniglia",u:"g"},scorza:{p:.5,l:"Scorza arancia",u:"g"},miele:{p:3,l:"Miele",u:"g"}},
    tec:[{id:"lievito_madre",dp:30,rt:28,ph:[{n:"1° impasto",b:720},{n:"2° impasto",b:420}],nt:"Come panettone."}],
    forma:["Stesso procedimento del panettone (doppio impasto, incordatura, pirlatura) ma SENZA uvetta e canditi.","In pirottini di carta, impasto a 2 cm sotto il bordo. Lievitare fino al bordo.","Preparare la GLASSA: montare albumi con frusta, aggiungere zucchero a velo, farina di mandorle e fecola di patate fino a ottenere un composto denso e spalmabile.","Stendere la glassa sulla sommità del panettone con spatola offset, coprendo tutta la superficie. Spessore circa 3-4 mm.","Cospargere con granella di zucchero in grani e mandorle lamellate, premendo leggermente.","Dopo cottura, capovolgere subito con 2 ferri da calza. La glassa deve risultare crepata e dorata."],note:"Panettone senza canditi, con glassa mandorle. La glassa deve crepare.",cot:{type:"curve",curve:"panettone"}},
  colomba:{name:"Colomba",cat:"dolce",icon:"🕊️",dp:1,dw:1000,tdi:26,fr:12,
    rec:{farina:{p:100,l:"Farina W380-400",u:"g"},burro:{p:35,l:"Burro",u:"g"},zucchero:{p:22,l:"Zucchero",u:"g"},tuorli:{p:22,l:"Tuorli",u:"g"},acqua:{p:20,l:"Acqua",u:"ml"},sale:{p:1,l:"Sale",u:"g"},lievito:{p:30,l:"Lievito madre",u:"g"},canditi:{p:25,l:"Scorze arancia candite",u:"g"},vaniglia:{p:.5,l:"Vaniglia",u:"g"},miele:{p:3,l:"Miele",u:"g"}},
    tec:[{id:"lievito_madre",dp:30,rt:28,ph:[{n:"1° impasto",b:720},{n:"2° impasto",b:420}],nt:"Come panettone."}],
    forma:["Stesso procedimento del panettone (doppio impasto, incordatura). Canditi di arancia 8-10 mm tagliati a mano.","Porzionare: corpo circa 600 g, due ali circa 200 g ciascuna. Pirlare ogni pezzo separatamente.","Nello stampo a colomba: posizionare il corpo al centro e le due ali incrociate sopra, perpendicolari.","Lievitare fino al bordo. Stendere glassa (come veneziana) sulla superficie. Decorare con mandorle intere e granella di zucchero.","Dopo cottura, capovolgere subito con 2 ferri da calza. Raffreddare capovolto 8-12 ore."],note:"Senza uvetta. Canditi 8-10mm.",cot:{type:"curve",curve:"panettone"}},
  brioche:{name:"Brioche / Cornetti",cat:"dolce",icon:"🥐",dp:12,dw:80,tdi:24,fr:10,
    rec:{farina:{p:100,l:"Farina W300-350",u:"g"},burro:{p:30,l:"Burro",u:"g"},zucchero:{p:15,l:"Zucchero",u:"g"},uova:{p:25,l:"Uova intere",u:"g"},latte:{p:25,l:"Latte intero",u:"ml"},sale:{p:1.5,l:"Sale",u:"g"},lievito:{p:4,l:"Lievito",u:"g"},vaniglia:{p:.5,l:"Vaniglia",u:"g"},scorza:{p:.3,l:"Scorza limone",u:"g"}},
    tec:[{id:"lievito_fresco",dp:4,rt:24,ph:[{n:"Puntata",b:60}],co:{t:4,ph:[{n:"Riposo frigo",b:600},{n:"Ripresa TA",b:60},{n:"Appretto",b:105}]}},{id:"lievito_secco",dp:1.3,rt:24,ph:[{n:"Puntata",b:60}],co:{t:4,ph:[{n:"Riposo frigo",b:600},{n:"Ripresa+appretto",b:120}]}}],
    forma:["Porzionare l'impasto col tarocco e pesare ogni pezzo. Far riposare 10 min coperti.","BRIOCHE COL TUPPO: dividere ogni pezzo 2/3 + 1/3. Pirlare entrambi a sfera. Premere un dito al centro della sfera grande e incastrare quella piccola.","CORNETTI: stendere l'impasto a triangolo isoscele (base 10 cm, altezza 20 cm). Arrotolare dalla base verso la punta, tirando leggermente. Curvare le estremità a mezzaluna.","TRECCE: dividere ogni porzione in 3 filoncini lunghi uguali. Intrecciare partendo dal centro verso le estremità, sigillare.","Disporre su teglia con carta forno, distanziati 4-5 cm (cresceranno in cottura).","Spennellare con uovo sbattuto + cucchiaio di latte. Ripetere dopo 15 min per doratura uniforme."],note:"Burro DOPO incordatura, a pomata.",cot:{type:"curve",curve:"brioche"}},
  croissant:{name:"Croissant Sfogliati",cat:"dolce",icon:"🥐",dp:12,dw:80,tdi:22,fr:8,
    rec:{farina:{p:100,l:"Farina W300-340",u:"g"},latte:{p:50,l:"Latte freddo",u:"ml"},zucchero:{p:10,l:"Zucchero",u:"g"},sale:{p:2,l:"Sale",u:"g"},lievito:{p:2,l:"Lievito",u:"g"},burro_imp:{p:5,l:"Burro (impasto)",u:"g"},burro_sf:{p:40,l:"Burro sfogliatura",u:"g"}},
    tec:[{id:"lievito_fresco",dp:2,rt:22,ph:[{n:"Puntata breve",b:30}],co:{t:4,ph:[{n:"Riposo frigo",b:720},{n:"Sfogliatura",b:90},{n:"Riposo post-sfoglia",b:120},{n:"Appretto",b:120}]},nt:"Lievitazione nell'appretto finale. Frigo per il burro."}],
    forma:["Impastare BREVEMENTE in planetaria (vel. 1, max 5 min): solo fino a impasto liscio, NON incordare. Il glutine si svilupperà con le pieghe.","Stendere a rettangolo, avvolgere in pellicola e FRIGO minimo 8 ore (meglio 12). L'impasto deve essere ben freddo.","Preparare il panetto di burro: battere il burro freddo tra due fogli di carta forno con il mattarello fino a ottenere un rettangolo 20×15 cm, spessore uniforme. Deve avere la stessa consistenza dell'impasto (14-16°C).","SFOGLIATURA: avvolgere il burro nell'impasto steso. Eseguire 3 pieghe a 3 (ogni piega: stendere a rettangolo lungo e ripiegare in 3). 30 min in frigo tra ogni piega.","Dopo l'ultima piega, riposare in frigo 30 min. Stendere a sfoglia di 4 mm di spessore con il mattarello.","Tagliare triangoli isosceli: base 9 cm, altezza 25 cm. Usare righello e rotella.","Incidere un taglio di 1 cm alla base del triangolo, allargare leggermente, poi arrotolare dalla base alla punta con leggera tensione.","Curvare le estremità verso l'interno a mezzaluna, con la punta sotto per evitare che si apra in cottura.","Appretto finale: 1.5-2 ore a 24-26°C (MAI oltre 28°C o il burro fonde e cola). Devono raddoppiare e tremare al tocco.","Spennellare delicatamente con uovo sbattuto senza colare nei tagli della sfoglia."],note:"Burro 14-16°C = stessa consistenza dell'impasto.",cot:{type:"fixed",sc:[{l:"Ventilato",t:"180-190",tm:"16-18 min",n:"10 min senza aprire. Dorati scuro."}]}},
  baba:{name:"Babà",cat:"dolce",icon:"🍯",dp:12,dw:60,tdi:26,fr:10,
    rec:{farina:{p:100,l:"Farina W300-340",u:"g"},burro:{p:40,l:"Burro fuso (tiepido)",u:"g"},uova:{p:60,l:"Uova intere",u:"g"},zucchero:{p:8,l:"Zucchero",u:"g"},sale:{p:1,l:"Sale",u:"g"},lievito:{p:4,l:"Lievito",u:"g"}},
    tec:[{id:"lievito_fresco",dp:4,rt:26,ph:[{n:"Puntata",b:60},{n:"Appretto stampo",b:45}],nt:"Quasi pastella."},{id:"lievito_madre",dp:25,rt:28,ph:[{n:"Puntata",b:240},{n:"Appretto stampo",b:90}],nt:"Più aromatico."}],
    forma:["L'impasto è molto morbido, quasi una pastella. Trasferire con sac-à-poche (bocchetta liscia grande) o con cucchiaio.","Imburrare gli stampini (individuali o stampo grande a ciambella) con burro morbido, spolverare con farina.","Riempire ogni stampino a 1/3 dell'altezza — non di più, l'impasto triplicherà.","Lasciar lievitare scoperto fino a raggiungere il bordo dello stampo. Non superare il bordo.","Dopo cottura, sformare quando ancora tiepido. Il babà deve essere ben dorato e poroso (asciutto al centro = poco cotto).","BAGNA: portare a bollore 500 ml acqua + 350 g zucchero. Togliere dal fuoco, far scendere a 50°C.","Aggiungere 150 ml di rum alla bagna raffreddata. Mescolare.","Immergere ogni babà nella bagna per 2-3 min, girandolo, fino a completo assorbimento. Deve risultare imbevuto ma non sfaldato."],note:"Poroso e ben cotto. Asciutto al centro = poco cotto.",cot:{type:"curve",curve:"baba"}},
  bomboloni:{name:"Bomboloni",cat:"dolce",icon:"🍩",dp:12,dw:60,tdi:24,fr:10,
    rec:{farina:{p:100,l:"Farina W280-320",u:"g"},burro:{p:15,l:"Burro",u:"g"},zucchero:{p:12,l:"Zucchero",u:"g"},uova:{p:20,l:"Uova intere",u:"g"},latte:{p:30,l:"Latte",u:"ml"},sale:{p:1,l:"Sale",u:"g"},lievito:{p:4,l:"Lievito",u:"g"},vaniglia:{p:.5,l:"Vaniglia",u:"g"},scorza:{p:.3,l:"Scorza limone",u:"g"}},
    tec:[{id:"lievito_fresco",dp:4,rt:24,ph:[{n:"Puntata",b:60},{n:"Appretto",b:60}],co:{t:4,ph:[{n:"Riposo frigo",b:480},{n:"Ripresa",b:45},{n:"Appretto",b:60}]}}],
    forma:["Con il mattarello, stendere l'impasto a 1-1.5 cm di spessore su piano leggermente infarinato.","Con copapasta circolare da 8 cm, ritagliare i dischi. Raccogliere i ritagli, farli riposare 10 min e ristendere.","KRAPFEN: sovrapporre due dischi con un cucchiaino di farcitura (marmellata, crema) al centro. Sigillare i bordi premendo con le dita o con la forchetta.","BOMBOLONI: usare un solo disco, farcire DOPO la cottura con sac-à-poche inserita lateralmente.","Disporre su teglia infarinata, coprire con telo. Far lievitare fino a raddoppio (circa 1 ora).","Friggere in olio di arachide a 170°C, 1.5-2 min per lato. Non girare troppo presto. La 'riga bianca' al centro indica cottura corretta.","Scolare su carta assorbente e passare subito nello zucchero semolato."],note:"Riga bianca al centro = cottura corretta.",cot:{type:"fixed",sc:[{l:"Frittura",t:"165-170",tm:"1.5-2 min/lato",n:"Riga bianca al centro."}]}},
  maritozzi:{name:"Maritozzi",cat:"dolce",icon:"🤍",dp:10,dw:80,tdi:24,fr:10,
    rec:{farina:{p:100,l:"Farina W300-340",u:"g"},burro:{p:15,l:"Burro",u:"g"},zucchero:{p:15,l:"Zucchero",u:"g"},uova:{p:15,l:"Uova intere",u:"g"},tuorli:{p:10,l:"Tuorli",u:"g"},latte:{p:25,l:"Latte",u:"ml"},sale:{p:1,l:"Sale",u:"g"},lievito:{p:3,l:"Lievito",u:"g"},miele:{p:3,l:"Miele",u:"g"},olio:{p:5,l:"Olio EVO",u:"ml"},scorza:{p:.5,l:"Scorza arancia",u:"g"}},
    tec:[{id:"lievito_fresco",dp:3,rt:24,ph:[{n:"Puntata",b:90},{n:"Appretto",b:75}],co:{t:4,ph:[{n:"Riposo frigo",b:600},{n:"Ripresa+appretto",b:90}]}},{id:"lievito_madre",dp:25,rt:26,ph:[{n:"Puntata",b:240},{n:"Appretto",b:120}],nt:"Più aromatico."}],
    forma:["Porzionare e formare ovali allungati (circa 10 cm): pirlare a sfera, poi allungare rullando con le mani aperte, affusolando le estremità.","Disporre su teglia con carta forno, distanziati 4 cm (si allargano in cottura).","Spennellare con uovo sbattuto + un cucchiaio di latte per una doratura lucida.","Dopo cottura, far raffreddare completamente su griglia. Tagliare orizzontalmente a 2/3 dell'altezza SENZA separare le due metà.","Farcire con panna montata ben ferma (con 10% zucchero a velo + stabilizzante o mascarpone): riempire generosamente con sac-à-poche o cucchiaio.","Lisciare la panna a filo con spatola o coltello per ottenere il profilo piatto caratteristico. Servire il giorno stesso."],note:"Pane dolce leggero. Servire il giorno stesso.",cot:{type:"curve",curve:"brioche"}},
  graffa:{name:"Graffa Napoletana",cat:"dolce",icon:"🍩",dp:10,dw:70,tdi:24,fr:10,
    rec:{farina:{p:100,l:"Farina W260-280",u:"g"},patate:{p:30,l:"Patate lesse",u:"g"},zucchero:{p:12,l:"Zucchero",u:"g"},uova:{p:15,l:"Uova intere",u:"g"},burro:{p:10,l:"Burro",u:"g"},latte:{p:15,l:"Latte",u:"ml"},sale:{p:1,l:"Sale",u:"g"},lievito:{p:4,l:"Lievito",u:"g"},scorza:{p:.5,l:"Scorza agrumi",u:"g"},rum:{p:1,l:"Rum",u:"ml"}},
    tec:[{id:"lievito_fresco",dp:4,rt:24,ph:[{n:"Puntata",b:90},{n:"Appretto",b:60}]},{id:"lievito_madre",dp:20,rt:26,ph:[{n:"Puntata",b:240},{n:"Appretto",b:90}],nt:"Più digeribile."}],
    forma:["Lessare le patate, sbucciarle e schiacciarle con lo schiacciapatate ANCORA CALDE direttamente nella farina. Il calore aiuta l'assorbimento.","Aggiungere il resto degli ingredienti e impastare a mano o in planetaria fino a ottenere un impasto liscio ed elastico.","Porzionare e formare cilindri lunghi 15-18 cm rullando tra le mani e il piano.","Chiudere ogni cilindro ad anello sovrapponendo le estremità di 2 cm. Sigillare bene la giuntura premendo e rullando (se si apre in frittura, la graffa si deforma).","Disporre su teglia infarinata, coprire con telo. Far lievitare fino a raddoppio.","Friggere in olio abbondante a 170°C, circa 2 min per lato, fino a doratura (dorata, non scura).","Scolare su carta assorbente e passare subito nello zucchero semolato. Servire calde."],note:"Patata=soffice. Carnevale. Giuntura ben sigillata.",cot:{type:"fixed",sc:[{l:"Frittura",t:"165-170",tm:"2 min/lato",n:"Dorata, non scura."}]}},
  torta_rose:{name:"Torta di Rose",cat:"dolce",icon:"🌹",dp:1,dw:800,tdi:24,fr:10,
    rec:{farina:{p:100,l:"Farina W300-340",u:"g"},burro_imp:{p:15,l:"Burro (impasto)",u:"g"},zucchero:{p:12,l:"Zucchero",u:"g"},uova:{p:20,l:"Uova intere",u:"g"},latte:{p:30,l:"Latte",u:"ml"},sale:{p:1,l:"Sale",u:"g"},lievito:{p:3,l:"Lievito",u:"g"},vaniglia:{p:.5,l:"Vaniglia",u:"g"},burro_f:{p:20,l:"Burro (farcitura)",u:"g"},zucch_f:{p:10,l:"Zucchero (farcitura)",u:"g"}},
    tec:[{id:"lievito_fresco",dp:3,rt:24,ph:[{n:"Puntata",b:90},{n:"Appretto stampo",b:75}],co:{t:4,ph:[{n:"Riposo frigo",b:480},{n:"Ripresa+appretto",b:90}]}},{id:"lievito_madre",dp:20,rt:26,ph:[{n:"Puntata",b:240},{n:"Appretto stampo",b:120}]}],
    forma:["Con il mattarello, stendere l'impasto a rettangolo sottile (3-4 mm di spessore), circa 40×50 cm.","Spalmare uniformemente burro morbido (a pomata) su tutta la superficie con spatola o con le mani.","Cospargere con zucchero semolato (e cannella a piacere). Premere leggermente con le mani.","Arrotolare stretto dal lato lungo, come un rotolo svizzero. La chiusura deve restare sotto.","Con un coltello affilato o con il filo, tagliare rotoli di 3-4 cm di spessore. Si ottengono 12-15 pezzi.","Imburrare uno stampo rotondo (diametro 26-28 cm) o una teglia a cerniera.","Disporre i rotoli a spirale nello stampo partendo dal centro, lasciando 1 cm tra uno e l'altro.","Coprire con pellicola o telo umido. Lievitare fino a che i rotoli si toccano tra loro (circa 1-1.5 ore).","Spennellare la superficie con latte (o uovo sbattuto per più doratura). Infornare."],note:"Mantovana. Varianti: crema, Nutella, marmellata. Servire tiepida.",cot:{type:"curve",curve:"brioche"}},
};

const CATS=[{id:"salato",l:"Salati",i:"🧂"},{id:"dolce",l:"Dolci",i:"🍯"}];
const TABS=[{id:"ricetta",l:"Ricetta",i:"📋"},{id:"lievit",l:"Lievitazione",i:"🕐"},{id:"temp",l:"Temperature",i:"🌡️"},{id:"cottura",l:"Cottura",i:"🔥"},{id:"formatura",l:"Formatura",i:"👐"}];

/* ═══ COMPONENTS ═══ */
function Stepper({value,onChange,min=1,step=1,label}){
  return(
    <div style={{display:"flex",flexDirection:"column",gap:6}}>
      <span style={{fontSize:12,fontWeight:700,color:"#8b7355",letterSpacing:.3,textTransform:"uppercase"}}>{label}</span>
      <div style={{display:"flex",alignItems:"center",gap:0,background:"#f5ede3",borderRadius:12,overflow:"hidden",border:"1.5px solid #e0d0be"}}>
        <button onClick={()=>onChange(Math.max(min,value-step))} style={{width:44,height:44,border:"none",background:"transparent",fontSize:20,color:"#8b5e3c",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>−</button>
        <input type="number" value={value} onChange={e=>onChange(Math.max(min,+e.target.value))} style={{flex:1,border:"none",background:"transparent",textAlign:"center",fontSize:18,fontWeight:700,color:"#3d2b1f",fontFamily:"'Fraunces',serif",outline:"none",width:60,padding:"8px 0"}}/>
        <button onClick={()=>onChange(value+step)} style={{width:44,height:44,border:"none",background:"transparent",fontSize:20,color:"#8b5e3c",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>+</button>
      </div>
    </div>
  );
}

function LievP({product,ti,sTi}){
  const p=P[product],ts=p.tec;
  const[pct,sPct]=useState(ts[0].dp),[tmp,sTmp]=useState(ts[0].rt),[cold,sCold]=useState(false);
  useEffect(()=>{sPct(ts[ti].dp);sTmp(ts[ti].rt);sCold(false)},[product,ti]);
  const t=ts[ti],m=TK[t.id];
  const phs=cold&&t.co?t.co.ph:t.ph;
  const pTs=cold&&t.co?phs.map(x=>x.n.toLowerCase().includes("frigo")?t.co.t:tmp):phs.map(()=>tmp);
  const pTm=phs.map((x,i)=>cft(x.b,t.rt,t.dp,pTs[i],pct));
  const tot=pTm.reduce((s,v)=>s+v,0);
  return(
    <div>
      {/* Technique pills */}
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:18}}>
        {ts.map((x,i)=><button key={x.id} onClick={()=>sTi(i)} style={{padding:"8px 14px",border:"none",borderRadius:20,background:ti===i?"#3d2b1f":"#f5ede3",color:ti===i?"#f5ede3":"#6b5744",fontSize:12,fontWeight:700,cursor:"pointer",transition:"all .2s",fontFamily:"'Nunito Sans',sans-serif"}}>{TK[x.id].short}</button>)}
      </div>
      {/* Controls */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
        <div style={{display:"flex",flexDirection:"column",gap:6}}>
          <span style={{fontSize:12,fontWeight:700,color:"#8b7355",letterSpacing:.3,textTransform:"uppercase"}}>{m.label.split(" ").slice(-1)[0]} %</span>
          <input type="number" value={pct} min={.01} step={m.step} onChange={e=>sPct(Math.max(.01,+e.target.value))} style={{padding:"10px 12px",border:"1.5px solid #e0d0be",borderRadius:10,fontSize:16,fontFamily:"'Fraunces',serif",color:"#3d2b1f",background:"#faf6f1",outline:"none",width:"100%",boxSizing:"border-box"}}/>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:6}}>
          <span style={{fontSize:12,fontWeight:700,color:"#8b7355",letterSpacing:.3,textTransform:"uppercase"}}>Temp. °C</span>
          <input type="number" value={tmp} onChange={e=>sTmp(+e.target.value)} style={{padding:"10px 12px",border:"1.5px solid #e0d0be",borderRadius:10,fontSize:16,fontFamily:"'Fraunces',serif",color:"#3d2b1f",background:"#faf6f1",outline:"none",width:"100%",boxSizing:"border-box"}}/>
        </div>
      </div>
      {t.co&&<button onClick={()=>sCold(!cold)} style={{display:"flex",alignItems:"center",gap:8,width:"100%",padding:"10px 14px",border:cold?"2px solid #4a9bb0":"2px solid #e0d0be",borderRadius:10,background:cold?"#e8f4f8":"transparent",fontSize:13,fontWeight:600,color:cold?"#2c7a8e":"#8b7355",cursor:"pointer",marginBottom:16,fontFamily:"'Nunito Sans',sans-serif",transition:"all .2s"}}>❄️ Maturazione in frigo ({t.co.t}°C)</button>}
      {/* Pre-ferment */}
      {t.pf&&<div style={{background:"linear-gradient(135deg,#e8f4f8,#d8eef5)",borderRadius:14,padding:16,marginBottom:16}}>
        <div style={{fontSize:11,fontWeight:800,color:"#4a9bb0",textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Pre-fermento</div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:14,color:"#2c5f6e",fontWeight:600}}>{t.pf.n}</span>
          <span style={{fontFamily:"'Fraunces',serif",fontSize:22,color:"#2c7a8e",fontWeight:700}}>{ft(t.pf.b)}</span>
        </div>
        <div style={{fontSize:11,color:"#5a9aab",marginTop:4}}>{t.pf.rt}°C — {t.pf.yp}% lievito fresco</div>
      </div>}
      {/* Timeline */}
      <div style={{position:"relative",paddingLeft:20}}>
        <div style={{position:"absolute",left:9,top:20,bottom:20,width:2,background:"linear-gradient(to bottom,#d4a574,#e0d0be)"}}/>
        {phs.map((x,i)=>{const ic=pTs[i]<=6;return(
          <div key={i} style={{display:"flex",gap:14,alignItems:"flex-start",padding:"14px 0",position:"relative"}}>
            <div style={{width:20,height:20,borderRadius:"50%",background:ic?"#4a9bb0":"#c4883c",border:"3px solid #fffbf5",boxShadow:"0 0 0 2px "+(ic?"#4a9bb0":"#c4883c"),flexShrink:0,zIndex:1,marginTop:2}}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:14,fontWeight:700,color:"#3d2b1f"}}>{x.n}</div>
              <div style={{fontSize:12,color:"#8b7355",marginTop:2}}>{pTs[i]}°C</div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontFamily:"'Fraunces',serif",fontSize:18,fontWeight:700,color:ic?"#2c7a8e":"#c4883c"}}>{ft(pTm[i])}</div>
              <div style={{fontSize:10,color:"#a89880",marginTop:1}}>{fr(pTm[i])}</div>
            </div>
          </div>
        )})}
      </div>
      {/* Total */}
      <div style={{marginTop:12,padding:"12px 16px",background:"linear-gradient(135deg,#3d2b1f,#5c3d2e)",borderRadius:12,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={{fontSize:13,color:"#d4a574",fontWeight:600}}>Totale{t.pf?" (no pre-ferm.)":""}</span>
        <span style={{fontFamily:"'Fraunces',serif",fontSize:22,color:"#fef3e2",fontWeight:700}}>{ft(tot)}</span>
      </div>
      {(m.note||t.nt)&&<div style={{marginTop:12,padding:"10px 14px",background:"#f5ede3",borderRadius:10,fontSize:12,lineHeight:1.6,color:"#6b5744"}}>
        {m.note&&<div>💡 {m.note}</div>}
        {t.nt&&<div style={{marginTop:m.note?6:0}}>📝 {t.nt}</div>}
      </div>}
      <div style={{fontSize:10,color:"#b5a898",marginTop:10,textAlign:"center"}}>Modello Q10 — indicativo, giudicare a volume</div>
    </div>
  );
}

function CotP({product,pw}){
  const p=P[product],c=p.cot;
  if(c.type==="fixed")return(
    <div>{c.sc.map((s,i)=>(
      <div key={i} style={{background:"linear-gradient(135deg,#fef3e2,#fce8cf)",borderRadius:14,padding:18,marginBottom:10}}>
        <div style={{fontSize:12,fontWeight:800,color:"#8b7355",textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>{s.l}</div>
        <div style={{display:"flex",justifyContent:"space-around"}}>
          <div style={{textAlign:"center"}}><div style={{fontSize:11,color:"#8b7355",fontWeight:700,marginBottom:4}}>🌡️ TEMP.</div><div style={{fontFamily:"'Fraunces',serif",fontSize:24,color:"#c4883c",fontWeight:700}}>{s.t}°C</div></div>
          <div style={{width:1,background:"#d4a574"}}/>
          <div style={{textAlign:"center"}}><div style={{fontSize:11,color:"#8b7355",fontWeight:700,marginBottom:4}}>⏱️ TEMPO</div><div style={{fontFamily:"'Fraunces',serif",fontSize:24,color:"#c4883c",fontWeight:700}}>{s.tm}</div></div>
        </div>
        {s.n&&<div style={{marginTop:12,fontSize:12,color:"#6b5744",lineHeight:1.5,borderTop:"1px solid #e8d5c4",paddingTop:10}}>{s.n}</div>}
      </div>
    ))}</div>
  );
  const cv=BK[c.curve],calc=ib(pw,cv.table);
  return(
    <div>
      <div style={{textAlign:"center",padding:"8px 14px",background:"#f5ede3",borderRadius:10,marginBottom:14,fontSize:13,color:"#6b5744"}}>Per pezzo da <strong style={{color:"#3d2b1f"}}>{pw}g</strong></div>
      <div style={{background:"linear-gradient(135deg,#3d2b1f,#5c3d2e)",borderRadius:16,padding:20,marginBottom:14}}>
        <div style={{fontSize:12,color:"#d4a574",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:14}}>{cv.modo}</div>
        <div style={{display:"flex",justifyContent:"space-around",marginBottom:16}}>
          <div style={{textAlign:"center"}}><div style={{fontSize:10,color:"#a08878",fontWeight:700,marginBottom:4}}>🌡️ TEMPERATURA</div><div style={{fontFamily:"'Fraunces',serif",fontSize:36,color:"#f5c07a",fontWeight:700}}>{calc.temp}<span style={{fontSize:18}}>°C</span></div></div>
          <div style={{width:1,background:"#5c4a3a"}}/>
          <div style={{textAlign:"center"}}><div style={{fontSize:10,color:"#a08878",fontWeight:700,marginBottom:4}}>⏱️ TEMPO</div><div style={{fontFamily:"'Fraunces',serif",fontSize:36,color:"#f5c07a",fontWeight:700}}>{calc.time}<span style={{fontSize:18}}> min</span></div></div>
        </div>
        {cv.ti&&<div style={{textAlign:"center",padding:"10px",background:"rgba(255,255,255,.08)",borderRadius:10,fontSize:13,color:"#d4a574"}}>Temp. interna: <strong style={{color:"#f5c07a",fontSize:16}}>{cv.ti}°C</strong><br/><span style={{fontSize:11,color:"#a08878"}}>Sonda al centro</span></div>}
        {cv.v&&<div style={{marginTop:10,textAlign:"center",fontSize:13,color:"#8ec5d6",fontWeight:600}}>💨 Con vapore</div>}
      </div>
      {cv.fi&&<div style={{padding:"10px 14px",background:"#fef9f0",borderRadius:10,borderLeft:"3px solid #d4a574",fontSize:13,color:"#5c3d2e",marginBottom:10,lineHeight:1.5}}><strong>Fase iniziale:</strong> {cv.fi}</div>}
      {cv.note&&<div style={{fontSize:12,color:"#6b5744",lineHeight:1.5,fontStyle:"italic"}}>{cv.note}</div>}
      {/* Reference table */}
      <details style={{marginTop:16}}>
        <summary style={{fontSize:13,fontWeight:700,color:"#8b7355",cursor:"pointer",padding:"8px 0"}}>📊 Tabella riferimento per massa</summary>
        <div style={{borderRadius:12,overflow:"hidden",border:"1px solid #e0d0be",marginTop:8}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",padding:"8px 14px",background:"#3d2b1f",color:"#d4a574",fontSize:11,fontWeight:800,letterSpacing:.5}}>
            <span>PESO</span><span style={{textAlign:"center"}}>TEMP.</span><span style={{textAlign:"right"}}>TEMPO</span>
          </div>
          {cv.table.map((r,i)=>{const hl=Math.abs(pw-r.w)<=50;return(
            <div key={i} style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",padding:"8px 14px",fontSize:13,color:hl?"#3d2b1f":"#6b5744",background:hl?"#fef3e2":"transparent",fontWeight:hl?700:400,borderBottom:"1px solid #f0e6da"}}>
              <span>{r.w}g</span><span style={{textAlign:"center"}}>{r.t}°C</span><span style={{textAlign:"right"}}>{r.m} min</span>
            </div>
          )})}
        </div>
      </details>
    </div>
  );
}

function TmpC({product}){
  const p=P[product];
  const[tA,sA]=useState(22),[tF,sF]=useState(20),[tP,sP]=useState(22);
  const hasP=p.tec.some(t=>["lievito_madre","biga","poolish"].includes(t.id));
  const[uP,sUP]=useState(hasP);
  useEffect(()=>{sUP(hasP)},[product]);
  const tdi=p.tdi,f=p.fr;
  const tW=uP?tdi*4-tA-tF-tP-f:tdi*3-tA-tF-f;
  const cl=Math.max(2,Math.min(40,tW));
  const w=tW<2?"Acqua troppo fredda.":tW>40?"Acqua troppo calda.":null;
  return(
    <div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
        {[["Ambiente",tA,sA],["Farina",tF,sF]].map(([l,v,s])=>(
          <div key={l} style={{display:"flex",flexDirection:"column",gap:6}}>
            <span style={{fontSize:12,fontWeight:700,color:"#8b7355",letterSpacing:.3,textTransform:"uppercase"}}>{l}</span>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <input type="number" value={v} onChange={e=>s(+e.target.value)} style={{padding:"10px 12px",border:"1.5px solid #e0d0be",borderRadius:10,fontSize:16,fontFamily:"'Fraunces',serif",color:"#3d2b1f",background:"#faf6f1",outline:"none",width:60}}/>
              <span style={{fontSize:14,fontWeight:700,color:"#8b7355"}}>°C</span>
            </div>
          </div>
        ))}
      </div>
      <button onClick={()=>sUP(!uP)} style={{display:"flex",alignItems:"center",gap:8,width:"100%",padding:"10px 14px",border:uP?"2px solid #c4883c":"2px solid #e0d0be",borderRadius:10,background:uP?"#fef3e2":"transparent",fontSize:13,fontWeight:600,color:uP?"#8b5e3c":"#8b7355",cursor:"pointer",marginBottom:14,fontFamily:"'Nunito Sans',sans-serif"}}>🫙 Prefermento / LM</button>
      {uP&&<div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:16}}>
        <span style={{fontSize:12,fontWeight:700,color:"#8b7355",textTransform:"uppercase"}}>Prefermento</span>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <input type="number" value={tP} onChange={e=>sP(+e.target.value)} style={{padding:"10px 12px",border:"1.5px solid #e0d0be",borderRadius:10,fontSize:16,fontFamily:"'Fraunces',serif",color:"#3d2b1f",background:"#faf6f1",outline:"none",width:60}}/>
          <span style={{fontSize:14,fontWeight:700,color:"#8b7355"}}>°C</span>
        </div>
      </div>}
      {/* Result */}
      <div style={{background:"linear-gradient(135deg,#3d2b1f,#5c3d2e)",borderRadius:16,padding:20,textAlign:"center"}}>
        <div style={{fontSize:11,color:"#a08878",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>Temperatura acqua</div>
        <div style={{fontFamily:"'Fraunces',serif",fontSize:48,color:w?"#e8634a":"#f5c07a",fontWeight:900,lineHeight:1}}>{r1(cl)}°C</div>
        <div style={{fontSize:12,color:"#8b7355",marginTop:8}}>TDI {tdi}°C · Frizione {f}°C</div>
        {w&&<div style={{marginTop:10,padding:"6px 12px",background:"rgba(232,99,74,.15)",borderRadius:8,fontSize:12,color:"#e8634a",fontWeight:600}}>⚠ {w}</div>}
      </div>
      <div style={{marginTop:10,fontSize:10,color:"#b5a898",textAlign:"center"}}>{uP?"(TDI×4) − Amb − Farina − Pref − Frizione":"(TDI×3) − Amb − Farina − Frizione"}</div>
    </div>
  );
}

/* ═══ APP ═══ */
export default function App(){
  const[cat,sC]=useState("salato"),[prod,sP]=useState("pizza_napoletana"),[pcs,sN]=useState(4),[pw,sW]=useState(250),[tab,sT]=useState("ricetta"),[ti,sTi]=useState(0);
  const scrollRef=useRef(null);

  const p=P[prod];
  useEffect(()=>{sN(p.dp);sW(p.dw);sTi(0)},[prod]);
  const td=pcs*pw;
  const t=p.tec[ti]||p.tec[0],tk=TK[t.id];
  const ings=useMemo(()=>{const tp=Object.values(p.rec).reduce((s,v)=>s+v.p,0);const adjTp=tp-p.rec.lievito.p+t.dp;const fl=td/(adjTp/100);return Object.entries(p.rec).map(([k,v])=>{if(k==="lievito")return{k,l:tk.label,u:v.u,p:t.dp,w:r1(fl*t.dp/100)};return{k,l:v.l,u:v.u,p:v.p,w:r1(fl*v.p/100)}})},[prod,pcs,pw,ti]);
  const filt=Object.entries(P).filter(([,v])=>v.cat===cat);

  return(
    <div style={{minHeight:"100vh",background:"#faf6f1",fontFamily:"'Nunito Sans',sans-serif",color:"#3d2b1f"}}>

      {/* Header */}
      <header style={{background:"linear-gradient(135deg,#3d2b1f 0%,#5c3d2e 100%)",padding:"24px 20px 20px"}}>
        <div style={{maxWidth:520,margin:"0 auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:16}}>
            <span style={{fontSize:36}}>🫶🏻</span>
            <div>
              <h1 style={{fontFamily:"'Fraunces',serif",fontSize:28,color:"#fef3e2",margin:0,fontWeight:900}}>Lievitati</h1>
              <p style={{fontSize:12,color:"#c4883c",margin:0,marginTop:2,fontWeight:700,letterSpacing:.5}}>CALCOLATORE IMPASTI</p>
            </div>
          </div>
          {/* Category toggle */}
          <div style={{display:"flex",background:"rgba(255,255,255,.08)",borderRadius:12,padding:3}}>
            {CATS.map(c=><button key={c.id} onClick={()=>{sC(c.id);const f=Object.entries(P).find(([,v])=>v.cat===c.id);if(f)sP(f[0])}} style={{flex:1,padding:"10px 0",border:"none",borderRadius:10,background:cat===c.id?"#faf6f1":"transparent",color:cat===c.id?"#3d2b1f":"#a08878",fontSize:14,fontWeight:700,cursor:"pointer",transition:"all .25s",fontFamily:"'Nunito Sans',sans-serif"}}>{c.i} {c.l}</button>)}
          </div>
        </div>
      </header>

      <div style={{maxWidth:520,margin:"0 auto",padding:"0 16px 40px"}}>
        {/* Product scroller */}
        <div ref={scrollRef} className="hide-scroll" style={{display:"flex",gap:8,overflowX:"auto",padding:"16px 0",marginLeft:-16,marginRight:-16,paddingLeft:16,paddingRight:16}}>
          {filt.map(([k,v])=>(
            <button key={k} onClick={()=>sP(k)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,padding:"10px 8px",minWidth:76,border:prod===k?"2px solid #c4883c":"2px solid transparent",borderRadius:14,background:prod===k?"#fef3e2":"#fff",cursor:"pointer",fontFamily:"'Nunito Sans',sans-serif",color:"#3d2b1f",boxShadow:prod===k?"0 2px 12px rgba(196,136,60,.2)":"0 1px 4px rgba(0,0,0,.04)",transition:"all .2s",flexShrink:0}}>
              <span style={{fontSize:26}}>{v.icon}</span>
              <span style={{fontSize:10,fontWeight:700,lineHeight:1.2,textAlign:"center",color:prod===k?"#8b5e3c":"#8b7355",maxWidth:70}}>{v.name}</span>
            </button>
          ))}
        </div>

        {/* Quantity */}
        <div style={{background:"#fff",borderRadius:16,padding:20,marginBottom:14,boxShadow:"0 1px 6px rgba(0,0,0,.04)"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
            <Stepper label="Pezzi" value={pcs} onChange={sN} min={1}/>
            <Stepper label="Peso/pezzo (g)" value={pw} onChange={v=>sW(v)} min={10} step={10}/>
          </div>
          <div style={{marginTop:14,padding:"10px 16px",background:"linear-gradient(135deg,#3d2b1f,#5c3d2e)",borderRadius:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:12,color:"#a08878",fontWeight:700,textTransform:"uppercase",letterSpacing:.5}}>Impasto totale</span>
            <span style={{fontFamily:"'Fraunces',serif",fontSize:22,color:"#f5c07a",fontWeight:700}}>{td>=1000?`${r1(td/1000)} kg`:`${td} g`}</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="hide-scroll" style={{display:"flex",gap:4,overflowX:"auto",marginBottom:14,paddingBottom:2}}>
          {TABS.map(t=>(
            <button key={t.id} onClick={()=>sT(t.id)} style={{padding:"10px 14px",border:"none",borderRadius:10,background:tab===t.id?"#3d2b1f":"#fff",color:tab===t.id?"#fef3e2":"#8b7355",fontSize:12,fontWeight:700,cursor:"pointer",transition:"all .2s",fontFamily:"'Nunito Sans',sans-serif",whiteSpace:"nowrap",boxShadow:tab===t.id?"none":"0 1px 3px rgba(0,0,0,.04)",flexShrink:0}}>
              {t.i} {t.l}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{background:"#fff",borderRadius:16,padding:20,boxShadow:"0 1px 6px rgba(0,0,0,.04)",animation:"fadeIn .3s ease"}}>
          <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>

          {tab==="ricetta"&&<div>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
              <span style={{fontSize:28}}>{p.icon}</span>
              <h2 style={{fontFamily:"'Fraunces',serif",fontSize:20,margin:0,fontWeight:700,color:"#3d2b1f"}}>{p.name}</h2>
            </div>
            {p.tec.length>1&&<div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>
              {p.tec.map((x,i)=><button key={x.id} onClick={()=>sTi(i)} style={{padding:"7px 12px",border:"none",borderRadius:20,background:ti===i?"#3d2b1f":"#f5ede3",color:ti===i?"#f5ede3":"#6b5744",fontSize:11,fontWeight:700,cursor:"pointer",transition:"all .2s",fontFamily:"'Nunito Sans',sans-serif"}}>{TK[x.id].short}</button>)}
            </div>}
            {ings.map((ing,i)=>(
              <div key={ing.k} style={{display:"flex",alignItems:"center",padding:"11px 0",borderBottom:i<ings.length-1?"1px solid #f0ebe4":"none"}}>
                <div style={{flex:1,fontSize:14,fontWeight:500,color:"#3d2b1f"}}>{ing.l}</div>
                <div style={{width:45,textAlign:"center",fontSize:11,fontWeight:700,color:"#b5a898"}}>{ing.p}%</div>
                <div style={{width:80,textAlign:"right",fontFamily:"'Fraunces',serif",fontSize:16,fontWeight:700,color:"#c4883c"}}>{ing.w}<span style={{fontSize:12,fontWeight:400,color:"#8b7355",marginLeft:2}}>{ing.u}</span></div>
              </div>
            ))}
            {p.note&&<div style={{marginTop:16,padding:"12px 14px",background:"#f5ede3",borderRadius:10,fontSize:12,lineHeight:1.7,color:"#6b5744"}}>{p.note}</div>}
          </div>}

          {tab==="lievit"&&<LievP product={prod} ti={ti} sTi={sTi}/>}
          {tab==="temp"&&<TmpC product={prod}/>}
          {tab==="cottura"&&<CotP product={prod} pw={pw}/>}

          {tab==="formatura"&&<div>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              {p.forma.map((s,i)=>(
                <div key={i} style={{display:"flex",gap:14,alignItems:"flex-start"}}>
                  <div style={{minWidth:30,height:30,borderRadius:10,background:"linear-gradient(135deg,#c4883c,#d4a574)",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:800,flexShrink:0}}>{i+1}</div>
                  <div style={{fontSize:14,lineHeight:1.65,color:"#3d2b1f",paddingTop:4}}>{s}</div>
                </div>
              ))}
            </div>
            {p.note&&<div style={{marginTop:16,padding:"12px 14px",background:"#f5ede3",borderRadius:10,fontSize:12,lineHeight:1.7,color:"#6b5744"}}>{p.note}</div>}
          </div>}
        </div>
      </div>
    </div>
  );
}
