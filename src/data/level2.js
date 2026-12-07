import { T } from '../tiles.js';
import { makeGrid, fillRect, setTile, placeBigHouse, placeTree, placeSmallTree, placeBench, placeBin, placeFlower, placeHydrant, placeCone, roadRect, hRoad, vRoad, crosswalkH, crosswalkV, sidewalkRect } from './map_helpers.js';

export function buildLevel2() {
  const W=30, H=20;
  const base = makeGrid(W,H,T.GRASS);
  const overlay = makeGrid(W,H,0);

  fillRect(base,0,0,W,H,T.GRASS);
  // Main roads: horizontal middle and vertical center
  roadRect(base, 0, 8, W, 4); // horizontal road
  roadRect(base, 13, 0, 4, H); // vertical road
  // Crosswalks
  crosswalkH(base, 4, 8, 3); crosswalkH(base,4,9,3); crosswalkH(base,4,10,3); crosswalkH(base,4,11,3);
  crosswalkH(base, 23, 8, 3); crosswalkH(base,23,9,3); crosswalkH(base,23,10,3); crosswalkH(base,23,11,3);
  crosswalkV(base, 13, 3, 3); crosswalkV(base,14,3,3); crosswalkV(base,15,3,3); crosswalkV(base,16,3,3);
  crosswalkV(base, 13, 14, 3); crosswalkV(base,14,14,3); crosswalkV(base,15,14,3); crosswalkV(base,16,14,3);

  // Road markings
  for(let x=0;x<W;x++){ if(x<4|| (x>6&&x<13) || (x>16&&x<23) || x>25) setTile(base,x,10, (x%4<2)?T.ROAD_MARK_H:T.ROAD2); }
  for(let y=0;y<H;y++){ if(y<3|| (y>5&&y<8) || (y>11&&y<14) || y>16) setTile(base,13 + (y%2===0?1:1),y, T.ROAD2); }
  // fix intersection
  roadRect(base, 13, 8, 4, 4);
  // restore crosswalks
  crosswalkH(base, 4, 8, 3); crosswalkH(base,4,9,3); crosswalkH(base,4,10,3); crosswalkH(base,4,11,3);
  crosswalkH(base, 23, 8, 3); crosswalkH(base,23,9,3); crosswalkH(base,23,10,3); crosswalkH(base,23,11,3);
  crosswalkV(base, 13, 3, 3); crosswalkV(base,14,3,3); crosswalkV(base,15,3,3); crosswalkV(base,16,3,3);
  crosswalkV(base, 13, 14, 3); crosswalkV(base,14,14,3); crosswalkV(base,15,14,3); crosswalkV(base,16,14,3);

  // Sidewalks around roads
  sidewalkRect(base,0,7,W,1); sidewalkRect(base,0,12,W,1);
  sidewalkRect(base,12,0,1,H); sidewalkRect(base,17,0,1,H);
  // plaza area (top-left)
  sidewalkRect(base,2,2,9,4);
  // market area (top-right)
  sidewalkRect(base,19,2,9,4);
  // bottom plaza
  sidewalkRect(base,2,14,9,4);
  sidewalkRect(base,19,14,9,4);

  // Buildings
  placeBigHouse(overlay, 2, 0, 4, 2, {style:'gray', doorX:1});
  placeBigHouse(overlay, 7, 0, 4, 2, {style:'brown', doorX:2});
  placeBigHouse(overlay, 19, 0, 4, 2, {style:'brown', doorX:1});
  placeBigHouse(overlay, 24, 0, 4, 2, {style:'gray', doorX:2});
  // Shops bottom
  placeBigHouse(overlay, 2, 17, 4, 3, {style:'gray', doorX:1});
  placeBigHouse(overlay, 7, 17, 4, 3, {style:'brown', doorX:2});
  placeBigHouse(overlay, 19, 17, 4, 3, {style:'gray', doorX:1});
  placeBigHouse(overlay, 24, 17, 4, 3, {style:'brown', doorX:2});

  // Fountain/plaza decor
  setTile(overlay, 5, 4, T.FOUNTAIN);
  setTile(base, 5, 4, T.PAVEMENT);
  placeBench(overlay, 3, 4); placeBench(overlay, 7, 4);
  placeBin(overlay, 4, 4); placeBin(overlay, 8, 4);
  placeFlower(overlay,2,5); placeFlower(overlay,9,5);

  // right plaza
  placeBench(overlay, 20, 4); placeBench(overlay, 26, 4);
  placeBin(overlay, 21, 4);
  placeFlower(overlay,19,5); placeFlower(overlay,27,5); placeFlower(overlay,23,5);
  setTile(overlay, 24, 4, T.SIGN); // market sign

  // bottom areas
  placeBench(overlay, 4, 15); placeBin(overlay, 5, 15);
  placeBench(overlay, 22, 15); placeBin(overlay, 23, 15);
  placeHydrant(overlay, 10, 15);
  placeHydrant(overlay, 18, 15);

  // Trees
  const treeSpots = [[0,0],[11,0],[18,0],[29,0],[0,6],[29,6],[0,13],[29,13],[0,19],[11,19],[18,19],[29,19],[10,2],[28,2],[1,14],[28,14]];
  treeSpots.forEach(([x,y])=>placeSmallTree(overlay,x,y));
  placeTree(overlay,1,2); placeTree(overlay,28,2); placeTree(overlay,1,16); placeTree(overlay,28,16);

  // Cones near roadwork
  placeCone(overlay, 9, 7); placeCone(overlay, 10, 7);

  return {
    id:'level2',
    chapter:2,
    name:'Центральная площадь',
    description:'Оживлённый район с перекрёстками, магазинами и городской суетой. Здесь задания посложнее, а дорог больше.',
    width:W, height:H, base, overlay,
    spawn:{x:2,y:6},
    zones:[{name:'plaza',x:2,y:2,w:9,h:4},{name:'market',x:19,y:2,w:9,h:4}],
    cars:[
      {id:'c1',kind:'red',dir:'right',x:0*48,y:8*48+6,speed:70,minX:0,maxX:27*48,axis:'x'},
      {id:'c2',kind:'yellow',dir:'left',x:26*48,y:11*48-6,speed:60,minX:0,maxX:27*48,axis:'x'},
      {id:'c3',kind:'red',dir:'down',x:14*48+4,y:0*48,speed:55,minX:0*48,maxX:17*48,axis:'y',minY:0,maxY:17*48},
      {id:'c4',kind:'yellow',dir:'up',x:16*48-4,y:16*48,speed:50,minX:0,maxX:0,axis:'y',minY:0,maxY:17*48},
    ],
    pedestrians:[
      {id:'p1',sprite:T.NPC_OLD3,x:6*48,y:6*48,axis:'x',min:2*48,max:10*48,speed:20,dir:1},
      {id:'p2',sprite:T.NPC_KID3,x:22*48,y:6*48,axis:'x',min:19*48,max:27*48,speed:26,dir:-1},
      {id:'p3',sprite:T.NPC_2,x:10*48,y:13*48,axis:'x',min:2*48,max:11*48,speed:24,dir:1},
    ],
    props:[
      {id:'l2_bench_1',type:'bench',x:3,y:4,name:'Скамейка у фонтана',text:'Скамейка у фонтана. Слышно, как журчит вода — спокойно даже в центре города.'},
      {id:'l2_bench_2',type:'bench',x:7,y:4,name:'Скамейка у фонтана',text:'На скамейке кто-то оставил газету. Заголовок: "Город становится добрее".'},
      {id:'l2_bin_1',type:'bin',x:4,y:4,name:'Урна у площади',text:'Урна у фонтана. Чисто и аккуратно.'},
      {id:'l2_bin_2',type:'bin',x:8,y:4,name:'Урна у площади',text:'Пустая урна. Даже в центре люди следят за порядком.'},
      {id:'l2_bench_3',type:'bench',x:20,y:4,name:'Скамейка у магазина',text:'Отсюда удобно наблюдать за рынком и прохожими.'},
      {id:'l2_bench_4',type:'bench',x:26,y:4,name:'Скамейка у магазина',text:'Скамейка с видом на оживлённую улицу. Хорошее место для перерыва.'},
      {id:'l2_bin_3',type:'bin',x:21,y:4,name:'Урна у магазина',text:'Внутри только фантик. Мелочь, а приятно.'},
      {id:'l2_bench_5',type:'bench',x:4,y:15,name:'Скамейка у южной площади',text:'Тёплое место. Кажется, здесь любят сидеть местные старожилы.'},
      {id:'l2_bin_4',type:'bin',x:5,y:15,name:'Урна у южной площади',text:'Урна почти пустая. Город чистый.'},
      {id:'l2_bench_6',type:'bench',x:22,y:15,name:'Скамейка у кафе',text:'Можно было бы выпить тут кофе, если бы вы не были так заняты добрыми делами.'},
      {id:'l2_bin_5',type:'bin',x:23,y:15,name:'Урна у кафе',text:'Пахнет кофе. Рядом явно есть что-то вкусное.'},
      {id:'l2_secret_poster',type:'secret',x:29,y:18,name:'Старый плакат',text:'За углом вы находите старый плакат: "Центральная площадь — сердце города". Вы чувствуете себя частью этой истории.', hidden:true},
      {id:'l2_fountain',type:'fountain',x:5,y:4,name:'Фонтан',text:'Городской фонтан. Вода блестит на солнце. Здесь любят назначать встречи.'},
    ],
    npcs:[
      {
        id:'regulator',
        name:'Регулировщик Олег',
        role:'Полиция',
        sprite:T.NPC_6,
        x: 11, y: 6,
        dir:'down',
        dialog:{
          start:{ text:'Здравствуйте! На перекрёстке настоящий хаос — я потерял свой жезл и не могу нормально направлять движение. Поможете?',
            choices:[{label:'Помогу найти жезл.',next:'accept',action:{type:'acceptQuest',questId:'q2_regulator'}},{label:'Пока не до этого.',next:'bye'}] },
          accept:{ text:'Спасибо! Кажется, я оставил его где-то у южной площади. Ещё мне нужно, чтобы вы проверили знаки у переходов.', choices:[{label:'Понял, поищу.',next:null}]},
          bye:{ text:'Ладно, постараюсь сам.', choices:[{label:'Удачи.',next:null}]},
          progress:{ text:'Жезл должен быть где-то внизу, у южной площади. И не забудьте про безопасность на дороге!', choices:[{label:'Ищу.',next:null}]},
          complete:{ text:'Отлично! Жезл нашёлся, а вы очень выручили. Теперь перекрёсток под контролем.', choices:[{label:'Рад помочь!',next:null,action:{type:'completeQuest',questId:'q2_regulator'}}]},
          after:{ text:'Движение стало спокойнее. Спасибо за помощь!', choices:[{label:'Берегите порядок.',next:null}]}
        }
      },
      {
        id:'seller',
        name:'Продавец Марина',
        role:'Рынок',
        sprite:T.NPC_9,
        x: 25, y: 5,
        dir:'down',
        dialog:{
          start:{ text:'Привет! У меня сегодня большой заказ, но не хватает ингредиентов: яблоки и воду для лимонада. Поможешь собрать?',
            choices:[{label:'Помогу собрать.',next:'accept',action:{type:'acceptQuest',questId:'q2_market'}},{label:'Может позже.',next:'bye'}] },
          accept:{ text:'Чудесно! Яблоки лежат у палатки слева на площади, а бутылку воды можно взять у фонтана.', choices:[{label:'Сейчас принесу.',next:null}]},
          bye:{ text:'Жаль, тогда придётся выкручиваться самой.', choices:[{label:'Пока.',next:null}]},
          progress:{ text:'Мне нужны яблоки с площади и вода у фонтана. Ты уже нашёл что-нибудь?', choices:[{label:'Ещё собираю.',next:null}]},
          complete:{ text:'Всё на месте! Теперь получится лучший лимонад в городе. Спасибо тебе!', choices:[{label:'Приятного дня!',next:null,action:{type:'completeQuest',questId:'q2_market'}}]},
          after:{ text:'Лимонад удался! Горожане довольны.', choices:[{label:'Здорово!',next:null}]}
        }
      },
      {
        id:'artist',
        name:'Художник Денис',
        role:'Горожанин',
        sprite:T.NPC_10,
        x: 4, y: 14,
        dir:'right',
        dialog:{
          start:{ text:'Я рисую городскую площадь, но потерял свои кисти. Без них никак не закончить картину!',
            choices:[{label:'Я найду твои кисти.',next:'accept',action:{type:'acceptQuest',questId:'q2_artist'}},{label:'Не сейчас.',next:'bye'}] },
          accept:{ text:'Спасибо! Я мог оставить их около скамеек или у магазина. Они в маленьком футляре.', choices:[{label:'Поищу.',next:null}]},
          bye:{ text:'Эх, вдохновение уходит...', choices:[{label:'Вернусь позже.',next:null}]},
          progress:{ text:'Футляр с кистями небольшой, коричневый. Может, лежит где-то у скамейки?', choices:[{label:'Продолжаю поиск.',next:null}]},
          complete:{ text:'Мои кисти! Теперь я дорисую площадь. Ты попал на мою картину как герой дня!', choices:[{label:'Круто!',next:null,action:{type:'completeQuest',questId:'q2_artist'}}]},
          after:{ text:'Картина почти готова. Приходи на выставку!', choices:[{label:'Обязательно.',next:null}]}
        }
      },
      {
        id:'lostkid',
        name:'Мама Софии',
        role:'Жительница',
        sprite:T.NPC_11,
        x: 21, y: 14,
        dir:'down',
        dialog:{
          start:{ text:'Вы не видели моего ребёнка? София бегала тут рядом с собакой, а потом пропала из виду. Я волнуюсь!',
            choices:[{label:'Я помогу найти Софию.',next:'accept',action:{type:'acceptQuest',questId:'q2_kid'}},{label:'Надеюсь, найдётся.',next:'bye'}] },
          accept:{ text:'Спасибо! Она любит гулять у деревьев и скамеек. Собака у неё рыжая.', choices:[{label:'Найду!',next:null}]},
          bye:{ text:'Пожалуйста, если увидите девочку с собакой — скажите мне.', choices:[{label:'Хорошо.',next:null}]},
          progress:{ text:'София маленькая, в яркой одежде. Обычно она не уходит далеко.', choices:[{label:'Ищу дальше.',next:null}]},
          after:{ text:'Спасибо, что помогли найти Софию! Вы нас очень выручили.', choices:[{label:'Я рад, что всё хорошо.',next:null}]}
        }
      },
      {
        id:'sofia',
        name:'София',
        role:'Ребёнок',
        sprite:T.NPC_KID2,
        x: 8, y: 3,
        dir:'down',
        dialog:{
          start:{ text:'Привет! Я просто гуляю со своей игрушечной собакой. Тут так интересно!', choices:[{label:'Твоя мама тебя ищет!',next:'found',action:{type:'foundPerson',questId:'q2_kid'}},{label:'Привет!',next:null}] },
          found:{ text:'Ой! Правда? Я не хотела её пугать. Пойдём обратно к ней.', choices:[{label:'Пойдём, она у южной площади.',next:null,action:{type:'foundPerson',questId:'q2_kid'}}]},
          after:{ text:'Я больше не буду убегать далеко. Спасибо!', choices:[{label:'Береги маму :)',next:null,action:{type:'completeQuest',questId:'q2_kid'}}]}
        }
      }
    ]
  };
}
