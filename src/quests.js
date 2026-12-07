import { buildLevel1 } from './data/level1.js';
import { buildLevel2 } from './data/level2.js';
import { buildLevel3 } from './data/level3.js';

// Quest definitions per level.
// status: 'locked' | 'available' | 'active' | 'ready' | 'done'
export function createQuestState() {
  return {
    q1_find_scarf: {
      id: 'q1_find_scarf',
      level: 'level1',
      title: 'Потерянный платок',
      desc: 'Бабушка Роза потеряла платок в парке. Осмотрите парк и верните платок.',
      status: 'available',
      giver: 'grandma',
      kind: 'find',
      progress: 0,
      target: 1,
      objective: 'Найти платок в парке',
      hint: 'Поищите вокруг скамеек в парке справа.'
    },
    q1_delivery: {
      id: 'q1_delivery',
      level: 'level1',
      title: 'Срочная доставка',
      desc: 'Почтальон Илья попросил отнести посылку Максиму в нижний правый дом.',
      status: 'available',
      giver: 'courier',
      kind: 'deliver',
      progress: 0,
      target: 1,
      objective: 'Отнести посылку Максиму',
      hint: 'Максим ждёт у нижнего правого дома.'
    },
    q1_soda: {
      id: 'q1_soda',
      level: 'level1',
      title: 'Сломанный автомат',
      desc: 'Тётя Лена попросила починить автомат с газировкой у магазина.',
      status: 'available',
      giver: 'mechanic',
      kind: 'interact',
      progress: 0,
      target: 1,
      objective: 'Осмотреть и починить автомат',
      hint: 'Автомат стоит справа от тёти Лены.'
    },

    // Level 2
    q2_regulator: {
      id: 'q2_regulator',
      level: 'level2',
      title: 'Жезл регулировщика',
      desc: 'Регулировщик Олег потерял жезл. Найдите его у южной площади и верните владельцу.',
      status: 'available',
      giver: 'regulator',
      kind: 'find',
      progress: 0,
      target: 1,
      objective: 'Найти жезл регулировщика',
      hint: 'Поищите возле скамеек в нижней части карты.'
    },
    q2_market: {
      id: 'q2_market',
      level: 'level2',
      title: 'Ингредиенты для лимонада',
      desc: 'Продавец Марина просит принести яблоки и воду для лимонада.',
      status: 'available',
      giver: 'seller',
      kind: 'collect',
      progress: 0,
      target: 2,
      objective: 'Собрать ингредиенты (0/2)',
      hint: 'Яблоки на площади слева, вода — у фонтана.'
    },
    q2_artist: {
      id: 'q2_artist',
      level: 'level2',
      title: 'Потерянные кисти',
      desc: 'Художник Денис потерял футляр с кистями. Найдите его и верните художнику.',
      status: 'available',
      giver: 'artist',
      kind: 'find',
      progress: 0,
      target: 1,
      objective: 'Найти футляр с кистями',
      hint: 'Футляр мог остаться у скамеек возле магазина.'
    },
    q2_kid: {
      id: 'q2_kid',
      level: 'level2',
      title: 'Где София?',
      desc: 'Мама Софии волнуется. Найдите девочку и передайте, что мама её ждёт.',
      status: 'available',
      giver: 'lostkid',
      kind: 'talk',
      progress: 0,
      target: 1,
      objective: 'Найти Софию',
      hint: 'София любит гулять у деревьев и скамеек на левой стороне площади.'
    },

    // Level 3
    q3_mayor: {
      id: 'q3_mayor',
      level: 'level3',
      title: 'Финальное поручение мэра',
      desc: 'Мэр Виктор попросил помочь с городским благоустройством: найти важные документы у скамеек.',
      status: 'available',
      giver: 'mayor',
      kind: 'find',
      progress: 0,
      target: 1,
      objective: 'Найти документы для мэра',
      hint: 'Документы лежат где-то у скамеек в деловом районе.'
    },
    q3_delivery: {
      id: 'q3_delivery',
      level: 'level3',
      title: 'Доставка в мэрию',
      desc: 'Курьер Артём попросил доставить папку с документами мэру Виктору.',
      status: 'available',
      giver: 'courier2',
      kind: 'deliver',
      progress: 0,
      target: 1,
      objective: 'Доставить папку мэру',
      hint: 'Мэр стоит у фонтана в центре.'
    },
    q3_signs: {
      id: 'q3_signs',
      level: 'level3',
      title: 'Проверка дорожных знаков',
      desc: 'Инженер Света просит проверить 3 дорожных знака у пешеходных переходов.',
      status: 'available',
      giver: 'engineer',
      kind: 'inspect',
      progress: 0,
      target: 3,
      objective: 'Проверить дорожные знаки (0/3)',
      hint: 'Знаки расположены у переходов: слева, в центре и справа.'
    },
    q3_cat: {
      id: 'q3_cat',
      level: 'level3',
      title: 'Потерянная Мурка',
      desc: 'Мальчик Тим потерял кошку Мурку. Найдите её в тихом уголке района.',
      status: 'available',
      giver: 'lostcat',
      kind: 'find',
      progress: 0,
      target: 1,
      objective: 'Найти кошку Мурку',
      hint: 'Мурка любит прятаться у кустов и скамеек.'
    },
    q3_final: {
      id: 'q3_final',
      level: 'level3',
      title: 'Город говорит спасибо',
      desc: 'Встретьте знакомых из Тихого квартала и завершите финальную прогулку по городу.',
      status: 'available',
      giver: 'mayor',
      kind: 'talk',
      progress: 0,
      target: 1,
      objective: 'Поговорить со старыми друзьями',
      hint: 'Бабушка Роза и почтальон Илья ждут внизу слева.'
    },
  };
}

export function getLevelQuests(questState, levelId) {
  return Object.values(questState).filter(q => q.level === levelId);
}

export function countLevelDone(questState, levelId) {
  const qs = getLevelQuests(questState, levelId);
  return { done: qs.filter(q => q.status === 'done').length, total: qs.length };
}

export function countTotalDone(questState) {
  const qs = Object.values(questState);
  return { done: qs.filter(q => q.status === 'done').length, total: qs.length };
}

export function isLevelComplete(questState, levelId) {
  const { done, total } = countLevelDone(questState, levelId);
  return total > 0 && done >= total;
}

export function getActiveQuestForHUD(questState, levelId) {
  const qs = getLevelQuests(questState, levelId);
  const ready = qs.find(q => q.status === 'ready');
  if (ready) return { ...ready, hudText: `✅ ${ready.title}: сдайте задание` };
  const active = qs.find(q => q.status === 'active');
  if (active) return { ...active, hudText: active.objective };
  const available = qs.find(q => q.status === 'available');
  if (available) return { ...available, hudText: `Новый квест: ${available.title}` };
  const allDone = qs.length && qs.every(q => q.status === 'done');
  if (allDone) return { hudText: 'Все задания в этом районе выполнены! Подойдите к выходу или завершите главу.' };
  return { hudText: 'Исследуйте район и поговорите с жителями.' };
}

export function buildLevels() {
  const l1 = buildLevel1();
  const l2 = buildLevel2();
  const l3 = buildLevel3();

  // Add quest items / interactive objects into props for each level
  // Level 1
  l1.props.push(
    { id:'l1_scarf', type:'questItem', x:18, y:6, name:'Платок', text:'Это платок бабушки Розы! Его нужно вернуть.', questId:'q1_find_scarf', visibleWhen:'active', pickup:true },
  );
  // Level 2
  l2.props.push(
    { id:'l2_baton', type:'questItem', x:4, y:16, name:'Жезл', text:'Жезл регулировщика найден!', questId:'q2_regulator', visibleWhen:'active', pickup:true },
    { id:'l2_apples', type:'questItem', x:2, y:3, name:'Яблоки', text:'Свежие яблоки для лимонада.', questId:'q2_market', visibleWhen:'active', pickup:true, collectKey:'apples' },
    { id:'l2_water', type:'questItem', x:6, y:4, name:'Вода у фонтана', text:'Чистая вода из фонтана. Подойдёт для лимонада.', questId:'q2_market', visibleWhen:'active', pickup:true, collectKey:'water' },
    { id:'l2_brushes', type:'questItem', x:26, y:5, name:'Футляр с кистями', text:'Футляр с кистями художника.', questId:'q2_artist', visibleWhen:'active', pickup:true },
    { id:'l2_sign_check_1', type:'signCheck', x:4, y:7, name:'Дорожный знак', text:'Знак на месте. Хорошо видно водителям.', questId:null },
  );
  // Level 3
  l3.props.push(
    { id:'l3_docs', type:'questItem', x:30, y:4, name:'Документы', text:'Папка с документами для мэра.', questId:'q3_mayor', visibleWhen:'active', pickup:true },
    { id:'l3_cat_spot', type:'questItem', x:2, y:2, name:'Мурка', text:'Вы нашли Мурку! Она мяукает, но выглядит целой.', questId:'q3_cat', visibleWhen:'active', pickup:true },
    { id:'l3_sign_1', type:'signCheck', x:3, y:8, name:'Дорожный знак (левый)', text:'Знак проверен: крепление надёжное, видно отлично.', questId:'q3_signs', signId:'s1' },
    { id:'l3_sign_2', type:'signCheck', x:16, y:8, name:'Дорожный знак (центр)', text:'Знак проверен: отражатель чистый, угол нормальный.', questId:'q3_signs', signId:'s2' },
    { id:'l3_sign_3', type:'signCheck', x:29, y:8, name:'Дорожный знак (правый)', text:'Знак проверен: всё в порядке.', questId:'q3_signs', signId:'s3' },
  );

  return [l1, l2, l3];
}
