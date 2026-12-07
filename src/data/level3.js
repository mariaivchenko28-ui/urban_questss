import { T } from '../tiles.js';
import { makeGrid, fillRect, setTile, placeBigHouse, placeTree, placeSmallTree, placeBench, placeBin, placeFlower, placeHydrant, placeCone, roadRect, hRoad, vRoad, crosswalkH, crosswalkV, sidewalkRect } from './map_helpers.js';

export function buildLevel3() {
  const W=34, H=22;
  const base = makeGrid(W,H,T.GRASS);
  const overlay = makeGrid(W,H,0);

  fillRect(base,0,0,W,H,T.GRASS);
  // Roads grid
  roadRect(base, 0, 9, W, 4);  // main horizontal
  roadRect(base, 8, 0, 4, H);  // left vertical
  roadRect(base, 22, 0, 4, H); // right vertical

  // Crosswalks
  const hCrossYs = [9,10,11,12];
  [3, 16, 29].forEach(cx => { hCrossYs.forEach(y => crosswalkH(base,cx,y,3)); });
  const vCrossXsLeft = [8,9,10,11];
  const vCrossXsRight = [22,23,24,25];
  [4, 16].forEach(cy => { vCrossXsLeft.forEach(x => crosswalkV(base,x,cy,3)); vCrossXsRight.forEach(x => crosswalkV(base,x,cy,3)); });

  // Markings on horizontal road
  for(let x=0;x<W;x++){
    if ((x>=6 && x<=7) || (x>=12 && x<=15) || (x>=19 && x<=21) || (x>=26 && x<=28)) {
      setTile(base,x,10,(x%4<2)?T.ROAD_MARK_H:T.ROAD2);
      setTile(base,x,11,(x%4<2)?T.ROAD2:T.ROAD_MARK_H);
    }
  }
  // Reapply crosswalks
  [3,16,29].forEach(cx=>{hCrossYs.forEach(y=>crosswalkH(base,cx,y,3));});
  [4,16].forEach(cy=>{vCrossXsLeft.forEach(x=>crosswalkV(base,x,cy,3)); vCrossXsRight.forEach(x=>crosswalkV(base,x,cy,3));});
  // Intersections
  roadRect(base,8,9,4,4); roadRect(base,22,9,4,4);

  // Sidewalks
  sidewalkRect(base,0,8,W,1); sidewalkRect(base,0,13,W,1);
  sidewalkRect(base,7,0,1,H); sidewalkRect(base,12,0,1,H);
  sidewalkRect(base,21,0,1,H); sidewalkRect(base,26,0,1,H);

  // District zones sidewalks
  sidewalkRect(base,1,2,5,5);   // top-left
  sidewalkRect(base,14,2,6,5);  // top-mid
  sidewalkRect(base,28,2,4,5);  // top-right
  sidewalkRect(base,1,15,5,5);  // bottom-left
  sidewalkRect(base,14,15,6,5); // bottom-mid
  sidewalkRect(base,28,15,4,5); // bottom-right

  // Buildings (top row)
  placeBigHouse(overlay,1,0,4,2,{style:'brown',doorX:1});
  placeBigHouse(overlay,14,0,5,2,{style:'gray',doorX:2});
  placeBigHouse(overlay,28,0,4,2,{style:'brown',doorX:1});
  // mid-top
  placeBigHouse(overlay,1,5,4,3,{style:'gray',doorX:2});
  placeBigHouse(overlay,14,5,3,3,{style:'brown',doorX:1});
  placeBigHouse(overlay,18,5,3,3,{style:'gray',doorX:1});
  placeBigHouse(overlay,28,5,4,3,{style:'gray',doorX:2});
  // mid-bottom
  placeBigHouse(overlay,1,14,4,3,{style:'brown',doorX:1});
  placeBigHouse(overlay,14,14,3,3,{style:'gray',doorX:1});
  placeBigHouse(overlay,18,14,3,3,{style:'brown',doorX:1});
  placeBigHouse(overlay,28,14,4,3,{style:'brown',doorX:2});
  // bottom
  placeBigHouse(overlay,1,19,4,3,{style:'gray',doorX:2});
  placeBigHouse(overlay,14,19,5,3,{style:'brown',doorX:2});
  placeBigHouse(overlay,28,19,4,3,{style:'gray',doorX:1});

  // Decor
  const trees=[[0,0],[6,0],[13,0],[20,0],[27,0],[33,0],[0,4],[33,4],[0,8],[33,8],[0,13],[33,13],[0,18],[33,18],[0,21],[6,21],[13,21],[20,21],[27,21],[33,21]];
  trees.forEach(([x,y])=>placeSmallTree(overlay,x,y));
  placeTree(overlay,6,5); placeTree(overlay,27,5); placeTree(overlay,6,15); placeTree(overlay,27,15);
  // plaza
  setTile(overlay,16,3,T.FOUNTAIN); setTile(base,16,3,T.PAVEMENT);
  placeBench(overlay,14,3); placeBench(overlay,18,3);
  placeBin(overlay,15,3); placeBin(overlay,19,3);
  placeBench(overlay,3,3); placeBin(overlay,4,3);
  placeBench(overlay,29,3); placeBin(overlay,30,3);
  placeBench(overlay,3,16); placeBin(overlay,4,16);
  placeBench(overlay,16,16); placeBench(overlay,30,16);
  placeBin(overlay,17,16); placeBin(overlay,31,16);
  placeBench(overlay,16,7); placeBin(overlay,17,7);
  placeFlower(overlay,2,4); placeFlower(overlay,5,4); placeFlower(overlay,15,4); placeFlower(overlay,19,4); placeFlower(overlay,29,4); placeFlower(overlay,32,4);
  placeFlower(overlay,2,17); placeFlower(overlay,5,17); placeFlower(overlay,15,17); placeFlower(overlay,20,17); placeFlower(overlay,29,17); placeFlower(overlay,32,17);
  placeHydrant(overlay,6,7); placeHydrant(overlay,27,7); placeHydrant(overlay,6,14); placeHydrant(overlay,27,14);
  placeCone(overlay,12,8); placeCone(overlay,21,8);
  // sign/board
  setTile(overlay,20,3,T.SIGN);

  // some road details
  setTile(base,10,10,T.ROAD_MARK_H); setTile(base,11,10,T.ROAD_MARK_H);
  setTile(base,24,10,T.ROAD_MARK_H); setTile(base,25,10,T.ROAD_MARK_H);

  return {
    id:'level3',
    chapter:3,
    name:'Деловой район',
    description:'Финальный район: плотный трафик, большие здания и много людей. Помогите городу в последний раз и объедините истории всех районов.',
    width:W, height:H, base, overlay,
    spawn:{x:2,y:7},
    cars:[
      {id:'c1',kind:'red',dir:'right',x:0*48,y:9*48+6,speed:80,minX:0,maxX:31*48,axis:'x'},
      {id:'c2',kind:'yellow',dir:'left',x:30*48,y:12*48-6,speed:70,minX:0,maxX:31*48,axis:'x'},
      {id:'c3',kind:'red',dir:'down',x:9*48+4,y:0*48,speed:60,minX:0,maxX:0,axis:'y',minY:0,maxY:19*48},
      {id:'c4',kind:'yellow',dir:'up',x:24*48-4,y:18*48,speed:65,minX:0,maxX:0,axis:'y',minY:0,maxY:19*48},
      {id:'c5',kind:'yellow',dir:'right',x:10*48,y:11*48+2,speed:55,minX:0,maxX:31*48,axis:'x'},
    ],
    pedestrians:[
      {id:'p1',sprite:T.NPC_OLD4,x:5*48,y:7*48,axis:'x',min:1*48,max:6*48,speed:18,dir:1},
      {id:'p2',sprite:T.NPC_8,x:18*48,y:7*48,axis:'x',min:14*48,max:20*48,speed:24,dir:-1},
      {id:'p3',sprite:T.NPC_KID5,x:30*48,y:7*48,axis:'x',min:28*48,max:32*48,speed:28,dir:1},
      {id:'p4',sprite:T.NPC_12,x:15*48,y:13*48,axis:'x',min:13*48,max:20*48,speed:22,dir:1},
    ],
    props:[
      {id:'l3_bench_1',type:'bench',x:14,y:3,name:'Скамейка у фонтана',text:'Скамейка в деловом районе. Даже здесь можно перевести дух.'},
      {id:'l3_bench_2',type:'bench',x:18,y:3,name:'Скамейка у фонтана',text:'На скамейке лежит забытый билет на автобус. Надеюсь, владелец уже уехал куда хотел.'},
      {id:'l3_bin_1',type:'bin',x:15,y:3,name:'Урна',text:'Урна у офисов. Всё чисто.'},
      {id:'l3_bin_2',type:'bin',x:19,y:3,name:'Урна',text:'Пусто. Хорошо, когда люди не мусорят.'},
      {id:'l3_bench_3',type:'bench',x:3,y:3,name:'Скамейка',text:'Старая скамейка у дома. Удобное место, чтобы подумать.'},
      {id:'l3_bin_3',type:'bin',x:4,y:3,name:'Урна',text:'Урна у жилого дома. Кто-то бросил сюда смятую бумагу.'},
      {id:'l3_bench_4',type:'bench',x:29,y:3,name:'Скамейка',text:'Скамейка у бизнес-центра. Тут часто сидят на обеде.'},
      {id:'l3_bin_4',type:'bin',x:30,y:3,name:'Урна',text:'Урна полная чеков. Видимо, рядом оживлённый магазин.'},
      {id:'l3_bench_5',type:'bench',x:3,y:16,name:'Скамейка',text:'Скамейка у перекрёстка. Можно наблюдать за городом.'},
      {id:'l3_bin_5',type:'bin',x:4,y:16,name:'Урна',text:'В урне пусто. Порядок.'},
      {id:'l3_bench_6',type:'bench',x:16,y:16,name:'Скамейка',text:'Уютная скамейка. Вы слышите шум города и чувствуете, что помогли многим.'},
      {id:'l3_bench_7',type:'bench',x:30,y:16,name:'Скамейка',text:'Последняя скамейка в этом районе. Хорошее место для финала прогулки.'},
      {id:'l3_bin_6',type:'bin',x:17,y:16,name:'Урна',text:'Чистая урна.'},
      {id:'l3_bin_7',type:'bin',x:31,y:16,name:'Урна',text:'Урна у офиса. Ничего необычного.'},
      {id:'l3_bench_8',type:'bench',x:16,y:7,name:'Скамейка у дороги',text:'Скамейка рядом с дорогой. Отсюда видно весь центр.'},
      {id:'l3_bin_8',type:'bin',x:17,y:7,name:'Урна у дороги',text:'Урна рядом с переходом. Чисто.'},
      {id:'l3_secret_badge',type:'secret',x:33,y:20,name:'Секретный значок',text:'Вы нашли потерянный значок "Почётный житель города". Похоже, вы его заслужили.',hidden:true},
      {id:'l3_fountain',type:'fountain',x:16,y:3,name:'Фонтан',text:'Фонтан в деловом центре. Сюда приходят и офисные работники, и старые друзья.'},
    ],
    npcs:[
      { id:'mayor', name:'Мэр Виктор', role:'Мэрия', sprite:T.NPC_13, x:16, y:4, dir:'down',
        dialog:{
          start:{text:'Здравствуйте! Я мэр этого города. У нас финальный день благоустройства, и нам нужна помощь. Готовы объединить усилия?',
            choices:[{label:'Конечно, что нужно сделать?',next:'accept',action:{type:'acceptQuest',questId:'q3_mayor'}},{label:'Мне нужно осмотреться.',next:'bye'}]},
          accept:{text:'Нам нужно три вещи: найти документы, помочь курьеру и проверить дорожные знаки. Начнём с документов — они где-то у скамеек.',choices:[{label:'Я займусь этим.',next:null}]},
          progress:{text:'Проверьте список: документы, помощь курьеру, проверка знаков. Город рассчитывает на вас!',choices:[{label:'Работаю над этим.',next:null}]},
          complete:{text:'Вы справились! Город стал лучше благодаря вам. Спасибо от всех жителей.',choices:[{label:'Это было важно для меня.',next:null,action:{type:'completeQuest',questId:'q3_mayor'}}]},
          after:{text:'Вы настоящий герой города. Спасибо!',choices:[{label:'Спасибо вам!',next:null}]}
        }
      },
      { id:'courier2', name:'Курьер Артём', role:'Доставка', sprite:T.NPC_4, x:4, y:7, dir:'right',
        dialog:{
          start:{text:'У меня сломался самокат, а нужно доставить документы в мэрию. Выручишь?',
            choices:[{label:'Я доставлю документы.',next:'accept',action:{type:'acceptQuest',questId:'q3_delivery'}},{label:'Сейчас не могу.',next:'bye'}]},
          accept:{text:'Спасибо! Возьми папку с документами и отнеси мэру у фонтана.',choices:[{label:'Уже иду.',next:null}]},
          bye:{text:'Ладно, попробую починить самокат.',choices:[{label:'Пока.',next:null}]},
          progress:{text:'Документы нужно отнести мэру Виктору, он у фонтана в центре.',choices:[{label:'Понял.',next:null}]},
          after:{text:'Спасибо, что спас доставку!',choices:[{label:'Без проблем.',next:null}]}
        }
      },
      { id:'engineer', name:'Инженер Света', role:'Городские службы', sprite:T.NPC_7, x:29, y:7, dir:'down',
        dialog:{
          start:{text:'Мне нужно проверить три дорожных знака после вчерашней бури. Одна я не успею. Поможешь?',
            choices:[{label:'Помогу проверить знаки.',next:'accept',action:{type:'acceptQuest',questId:'q3_signs'}},{label:'Не сейчас.',next:'bye'}]},
          accept:{text:'Отлично! Осмотри знаки у трёх переходов: слева, в центре и справа. Просто подойди и проверь их.',choices:[{label:'Сделаю.',next:null}]},
          bye:{text:'Понимаю, дел много.',choices:[{label:'Увидимся.',next:null}]},
          progress:{text:'Нужно проверить 3 дорожных знака у пешеходных переходов.',choices:[{label:'Продолжаю.',next:null}]},
          complete:{text:'Все знаки на месте! Спасибо, теперь дороги безопаснее.',choices:[{label:'Безопасность прежде всего.',next:null,action:{type:'completeQuest',questId:'q3_signs'}}]},
          after:{text:'Все знаки исправны. Хорошая работа!',choices:[{label:'Спасибо.',next:null}]}
        }
      },
      { id:'lostcat', name:'Мальчик Тим', role:'Житель', sprite:T.NPC_KID6, x:30, y:18, dir:'left',
        dialog:{
          start:{text:'Вы видели мою кошку Мурку? Она убежала, когда машины загудели... Я очень переживаю.',
            choices:[{label:'Я найду Мурку.',next:'accept',action:{type:'acceptQuest',questId:'q3_cat'}},{label:'Надеюсь, найдётся.',next:'bye'}]},
          accept:{text:'Спасибо! Она любит прятаться у кустов и скамеек. Мурка полосатая и очень пугливая.',choices:[{label:'Поищу.',next:null}]},
          bye:{text:'Если увидите полосатую кошку — скажите мне, пожалуйста.',choices:[{label:'Хорошо.',next:null}]},
          progress:{text:'Мурка обычно прячется в тихих уголках, возле кустов или скамеек.',choices:[{label:'Ищу дальше.',next:null}]},
          complete:{text:'Мурка нашлась! Спасибо вам огромное! Я так рад!',choices:[{label:'Береги её!',next:null,action:{type:'completeQuest',questId:'q3_cat'}}]},
          after:{text:'Мурка больше не убегает. Спасибо!',choices:[{label:'Это хорошо.',next:null}]}
        }
      },
      { id:'oldfriend', name:'Бабушка Роза', role:'Гость из Тихого квартала', sprite:T.NPC_OLD2, x:6, y:16, dir:'down',
        dialog:{
          start:{text:'О, это ты! Мы с Ильёй приехали в деловой район на праздник города. Помнишь меня из Тихого квартала?',
            choices:[{label:'Конечно помню! Рад вас видеть.',next:'chat'},{label:'Как вы тут?',next:'chat'}]},
          chat:{text:'Город стал таким живым! Говорят, ты всем помогаешь. Мы гордимся тобой.',choices:[{label:'Спасибо, Роза!',next:null,action:{type:'meetOldFriends'}}]},
          after:{text:'Удачи тебе с финальными делами! Мы верим в тебя.',choices:[{label:'До встречи!',next:null}]}
        }
      },
      { id:'oldfriend2', name:'Почтальон Илья', role:'Гость из Тихого квартала', sprite:T.NPC_1, x:7, y:16, dir:'down',
        dialog:{
          start:{text:'Смотри-ка, какие люди! Я слышал, ты тут наводишь порядок. Как в старые добрые времена.',
            choices:[{label:'Приятно видеть знакомое лицо.',next:'chat'},{label:'Помнишь наш первый квест?',next:'chat'}]},
          chat:{text:'Ещё бы! С той посылки всё и началось. Теперь весь город о тебе говорит.',choices:[{label:'Ха, приятно слышать.',next:null,action:{type:'meetOldFriends'}}]},
          after:{text:'Если нужна доставка — ты знаешь, к кому обращаться!',choices:[{label:'Точно!',next:null}]}
        }
      },
    ]
  };
}
