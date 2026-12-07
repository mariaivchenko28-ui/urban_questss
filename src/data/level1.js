import { T } from '../tiles.js';
import { makeGrid, fillRect, setTile, placeBigHouse, placeTree, placeSmallTree, placeBench, placeBin, placeFlower, placeHydrant, placeCone, roadRect, hRoad, vRoad, crosswalkH, crosswalkV, sidewalkRect } from './map_helpers.js';

// We'll define maps as plain objects. The engine will normalize them.
// Each level: id, name, chapter, description, width, height, base, overlay, spawn, npcs, items, cars, props, zones, quests

function cloneGrid(g){ return g.map(r=>r.slice()); }

export function buildLevel1() {
  const W=26, H=18;
  const base = makeGrid(W,H,T.GRASS);
  const overlay = makeGrid(W,H,0);

  // Ground layout: cozy neighborhood
  fillRect(base, 0, 0, W, H, T.GRASS);
  // sidewalks
  sidewalkRect(base, 2, 4, 22, 1); // top sidewalk
  sidewalkRect(base, 2, 10, 22, 1); // mid sidewalk
  sidewalkRect(base, 2, 15, 22, 1); // bottom sidewalk
  sidewalkRect(base, 2, 4, 1, 12); // left sidewalk
  sidewalkRect(base, 23, 4, 1, 12); // right sidewalk
  sidewalkRect(base, 12, 4, 1, 12); // center vertical sidewalk

  // road horizontal
  roadRect(base, 2, 11, 22, 3);
  // crosswalks
  crosswalkH(base, 5, 11, 3);
  crosswalkH(base, 5, 12, 3);
  crosswalkH(base, 5, 13, 3);
  crosswalkH(base, 17, 11, 3);
  crosswalkH(base, 17, 12, 3);
  crosswalkH(base, 17, 13, 3);
  // road markings
  for(let x=2;x<24;x++){ setTile(base,x,12, (x%4===0||x%4===1)?T.ROAD_MARK_H:T.ROAD2); }
  // restore crosswalks over markings
  crosswalkH(base, 5, 11, 3); crosswalkH(base, 5, 12, 3); crosswalkH(base, 5, 13, 3);
  crosswalkH(base, 17, 11, 3); crosswalkH(base, 17, 12, 3); crosswalkH(base, 17, 13, 3);

  // small park patch
  fillRect(base, 14, 5, 7, 5, T.GRASS);
  // dirt path in park
  for(let x=14;x<=20;x++) setTile(base,x,7,T.DIRT);
  setTile(base,15,6,T.DIRT); setTile(base,15,8,T.DIRT);

  // Houses (top row)
  placeBigHouse(overlay, 3, 1, 4, 3, {style:'gray', doorX:1});
  placeBigHouse(overlay, 8, 1, 4, 3, {style:'brown', doorX:2});
  placeBigHouse(overlay, 15, 1, 4, 3, {style:'gray', doorX:1});
  placeBigHouse(overlay, 20, 1, 3, 3, {style:'brown', doorX:1});

  // Houses (bottom row)
  placeBigHouse(overlay, 3, 14, 4, 3, {style:'brown', doorX:2});
  placeBigHouse(overlay, 9, 14, 4, 3, {style:'gray', doorX:1});
  placeBigHouse(overlay, 15, 14, 4, 3, {style:'brown', doorX:2});
  placeBigHouse(overlay, 20, 14, 3, 3, {style:'gray', doorX:1});

  // Trees and decor
  placeTree(overlay, 1, 2); placeTree(overlay, 1, 8); placeTree(overlay, 1, 15);
  placeTree(overlay, 24, 2); placeTree(overlay, 24, 8); placeTree(overlay, 24, 15);
  placeSmallTree(overlay, 13, 2); placeSmallTree(overlay, 7, 8);
  placeSmallTree(overlay, 14, 5); placeSmallTree(overlay, 20, 5);
  placeFlower(overlay, 4, 5); placeFlower(overlay, 9, 5); placeFlower(overlay, 16, 5); placeFlower(overlay, 21, 5);
  placeFlower(overlay, 4, 9); placeFlower(overlay, 10, 9); placeFlower(overlay, 21, 9);
  placeHydrant(overlay, 11, 9);
  placeCone(overlay, 14, 9);

  // Benches and bins (inspectables for achievement)
  placeBench(overlay, 6, 5);
  placeBin(overlay, 7, 5);
  placeBench(overlay, 18, 8);
  placeBin(overlay, 19, 8);
  placeBench(overlay, 11, 15); // near bottom sidewalk (note: will be on sidewalk row? adjust)
  // adjust bench/bin positions to be on walkable tiles (not on road)
  // place them on sidewalk/grass areas
  // remove bench at 11,15 because that's inside house area; put elsewhere
  setTile(overlay, 11, 15, 0);
  placeBench(overlay, 13, 9);
  placeBin(overlay, 22, 9);

  // Soda machine (quest object) - use a sign/box tile
  setTile(overlay, 22, 5, T.SIGN2);

  // A hidden secret sparkle spot will be handled as item/prop logic, not tile

  return {
    id: 'level1',
    chapter: 1,
    name: 'Тихий квартал',
    description: 'Уютный район, где все друг друга знают. Помогите соседям с мелкими делами и познакомьтесь с городом.',
    width: W,
    height: H,
    base,
    overlay,
    spawn: { x: 3, y: 8 },
    zones: [
      { name: 'park', x: 14, y: 5, w: 7, h: 5 }
    ],
    cars: [
      {
        id: 'c1',
        kind: 'red',
        dir: 'right',
        x: 2 * 48, y: 11 * 48 + 6,
        speed: 55,
        minX: 2 * 48, maxX: 21 * 48,
        axis: 'x'
      },
      {
        id: 'c2',
        kind: 'yellow',
        dir: 'left',
        x: 20 * 48, y: 13 * 48 - 6,
        speed: 45,
        minX: 2 * 48, maxX: 21 * 48,
        axis: 'x'
      }
    ],
    pedestrians: [
      { id: 'p1', sprite: T.NPC_OLD1, x: 6*48, y: 4*48, axis:'x', min:3*48, max:10*48, speed: 22, dir:1 },
      { id: 'p2', sprite: T.NPC_KID1, x: 16*48, y: 9*48, axis:'x', min:14*48, max:20*48, speed: 28, dir:-1 },
    ],
    props: [
      { id:'l1_bench_1', type:'bench', x:6, y:5, name:'Скамейка у дома', text:'Старая деревянная скамейка. На ней вырезаны чьи-то инициалы: "А + М". Милота.' },
      { id:'l1_bin_1', type:'bin', x:7, y:5, name:'Урна', text:'Пустая урна. Кто-то аккуратно выбросил обёртку от конфеты. Порядок!' },
      { id:'l1_bench_2', type:'bench', x:18, y:8, name:'Скамейка в парке', text:'Удобная скамейка в тени. Здесь приятно отдохнуть после прогулки.' },
      { id:'l1_bin_2', type:'bin', x:19, y:8, name:'Урна в парке', text:'В урне лежит листовка: "Берегите свой город". Хороший совет.' },
      { id:'l1_bench_3', type:'bench', x:13, y:9, name:'Скамейка у дороги', text:'С этой скамейки видно весь квартал. Вы замечаете, как город просыпается.' },
      { id:'l1_bin_3', type:'bin', x:22, y:9, name:'Урна у перехода', text:'Урна блестит чистотой. Видимо, дворник уже прошёлся.' },
      { id:'l1_soda', type:'soda', x:22, y:5, name:'Автомат с газировкой', text:'Старый автомат с газировкой. Кнопки залипли, но выглядит ремонтопригодным.' },
      { id:'l1_secret_note', type:'secret', x:24, y:16, name:'Спрятанная записка', text:'Вы нашли записку под кустом: "Самый лучший город — тот, где люди помогают друг другу".', hidden:true },
    ],
    npcs: [
      {
        id:'grandma',
        name:'Бабушка Роза',
        role:'Соседка',
        sprite: T.NPC_OLD2,
        x: 5, y: 5,
        dir:'down',
        dialog: {
          start: {
            text: 'Ох, здравствуй, милый! Я тут прогуливаюсь, да вот беда — потеряла свой любимый платок. Кажется, обронила его где-то в парке.',
            choices: [
              { label: 'Я поищу ваш платок!', next: 'accept', action: { type:'acceptQuest', questId:'q1_find_scarf' } },
              { label: 'Попробую заглянуть позже.', next: 'bye' }
            ]
          },
          accept: { text: 'Спасибо тебе, добрый человек! Парк прямо справа, за деревьями.', choices: [ { label: 'Скоро вернусь.', next: null } ] },
          bye: { text: 'Хорошо, солнышко. Буду тут отдыхать.', choices: [ { label: 'До свидания.', next: null } ] },
          progress: { text: 'Ты уже нашёл мой платок? Кажется, я видела его где-то у скамеек в парке.', choices: [ { label: 'Ещё ищу!', next: null } ] },
          complete: { text: 'Мой платок! Как я рада! Спасибо тебе огромное. Ты настоящий помощник.', choices: [ { label: 'Рад был помочь!', next: null, action: { type:'completeQuest', questId:'q1_find_scarf' } } ] },
          after: { text: 'Теперь могу спокойно гулять. Спасибо ещё раз!', choices: [ { label: 'Берегите себя.', next: null } ] }
        }
      },
      {
        id:'courier',
        name:'Почтальон Илья',
        role:'Почта района',
        sprite: T.NPC_1,
        x: 9, y: 9,
        dir:'down',
        dialog: {
          start: {
            text: 'Привет! У меня завал — нужно срочно отнести посылку жильцу в доме напротив, а я ещё не успел закончить маршрут. Поможешь?',
            choices: [
              { label: 'Конечно, давай посылку.', next: 'accept', action: { type:'acceptQuest', questId:'q1_delivery' } },
              { label: 'Сейчас не могу.', next: 'bye' }
            ]
          },
          accept: { text: 'Отлично! Отнеси её Максиму, он живёт в коричневом доме внизу справа. Он уже ждёт.', choices: [ { label: 'Понял!', next: null } ] },
          bye: { text: 'Ладно, как-нибудь сам управлюсь.', choices: [ { label: 'Пока.', next: null } ] },
          progress: { text: 'Максим ждёт посылку в нижнем правом доме. Не забудь!', choices: [ { label: 'Уже несу.', next: null } ] },
          after: { text: 'Спасибо за помощь с доставкой! Город держится на таких людях, как ты.', choices: [ { label: 'Всегда пожалуйста.', next: null } ] }
        }
      },
      {
        id:'maxim',
        name:'Максим',
        role:'Житель',
        sprite: T.NPC_3,
        x: 21, y: 13,
        dir:'left',
        dialog: {
          start: { text: 'Привет! Я жду важную посылку. Почтальон сегодня задерживается...', choices: [ { label: 'Понятно.', next: null } ] },
          waiting: { text: 'О, это моя посылка? Наконец-то!', choices: [ { label: 'Да, Илья просил передать.', next: null, action: { type:'deliverItem', questId:'q1_delivery', item:'parcel' } } ] },
          after: { text: 'Спасибо за доставку! Теперь я смогу починить свою полку.', choices: [ { label: 'Удачи с ремонтом!', next: null } ] }
        }
      },
      {
        id:'mechanic',
        name:'Тётя Лена',
        role:'Хозяйка магазина',
        sprite: T.NPC_5,
        x: 20, y: 5,
        dir:'down',
        dialog: {
          start: {
            text: 'Эх, автомат с газировкой опять сломался. А дети так его любят. Мне бы кто-нибудь помог его починить...',
            choices: [
              { label: 'Я могу починить!', next: 'accept', action: { type:'acceptQuest', questId:'q1_soda' } },
              { label: 'Извини, не разбираюсь.', next: 'bye' }
            ]
          },
          accept: { text: 'Спасибо! Осмотри автомат справа от меня. Думаю, просто нужно подтянуть кнопку и вставить монетку.', choices: [ { label: 'Сейчас посмотрю.', next: null } ] },
          bye: { text: 'Эх, ладно. Может, позже найдётся мастер.', choices: [ { label: 'Пока.', next: null } ] },
          progress: { text: 'Автомат стоит прямо справа, у стены. Попробуй осмотреть его.', choices: [ { label: 'Иду.', next: null } ] },
          complete: { text: 'Он снова работает! Ты просто чудо. Держи холодную газировку — за счёт заведения!', choices: [ { label: 'Спасибо!', next: null, action: { type:'completeQuest', questId:'q1_soda' } } ] },
          after: { text: 'Автомат работает отлично. Заходи ещё!', choices: [ { label: 'Обязательно.', next: null } ] }
        }
      }
    ]
  };
}

