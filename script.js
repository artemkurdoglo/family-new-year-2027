const veraFollowers = '957';
const veraStartingFollowers = '500';
const veraReelViews = '1,6 млн';

const greetings = [
  {
    name: 'Вера',
    color: 'cream',
    scene: 'constellation',
    chapters: [
      {
        title: 'Вера, твой год в кадре',
        text: `В начале года в твоём Instagram было около ${veraStartingFollowers} подписчиков. А летом один ролик увидело гораздо больше людей.`,
      },
      {
        title: 'Почти вдвое больше подписчиков',
        text: `В декабре у тебя уже ${veraFollowers} подписчиков. Я рад, что за этот год у твоих видео появилось столько новых зрителей.`,
      },
      {
        title: 'Ролик, который разлетелся',
        text: `Твой июльский ролик про молодёжный сленг набрал ${veraReelViews} просмотров. Вот это размах, Вера!`,
        art: 'reel',
        link: 'https://www.instagram.com/vera_kurdo/reel/Dax-nMcqS-q/',
      },
      {
        title: 'Вера, с Новым 2027 годом!',
        text: 'Горжусь тобой. Желаю тебе в 2027 году взять новую вершину и набрать 100 000 подписчиков!',
      },
    ],
  },
  {
    name: 'Михаил',
    color: 'slate',
    scene: 'dinner',
    chapters: [
      {
        title: 'Михаил, твой год за столом',
        text: 'Из всего, что ты готовил в этом году, у меня есть одно любимое блюдо. Догадываешься, какое?',
      },
      {
        title: 'Твой бефстроганов',
        text: 'Для меня блюдом года стал твой бефстроганов. Спасибо, что благодаря тебе я мог почувствовать себя как в ресторане прямо у нас дома.',
      },
      {
        title: 'Михаил, с Новым 2027 годом!',
        text: 'Желаю тебе ещё больше вдохновения, новых кулинарных открытий и счастливых моментов в новом году!',
      },
    ],
  },
  {
    name: 'Эмилия',
    color: 'charcoal',
    scene: 'notebook',
    chapters: [
      {
        title: 'Эмилия, твой год по страницам',
        text: 'Я вспомнил две вещи, которые хочется сохранить в твоей открытке. Одна про школу, другая про лето.',
      },
      {
        title: 'Оценки, которыми можно гордиться',
        text: 'Ты закончила ещё один школьный год с хорошими оценками. Мне приятно видеть, как ты сама этим гордишься.',
      },
      {
        title: 'То самое лето у моря',
        text: 'Ты так ждала этой поездки. Летом мы наконец слетали в Турцию на море. Я рад, что мы побывали там вместе.',
        art: 'sea',
      },
      {
        title: 'Эмилия, с Новым 2027 годом!',
        text: 'Желаю удачи в следующем учебном году, отличных оценок, интересных открытий и побольше радостных моментов!',
      },
    ],
  },
];

const completed = new Set();
const screenContent = document.querySelector('#screen');
const postcard = document.querySelector('.postcard');
const nameCardTemplate = document.querySelector('#name-card');
const actionTemplate = document.querySelector('#action-button');
const storyReader = document.querySelector('#story-reader');
const storyNavigation = document.querySelector('#story-navigation');
const storyProgress = document.querySelector('#story-progress');
const storyHint = document.querySelector('#story-hint');
const greetingSceneTemplate = document.querySelector('#greeting-scene');

function screenHeading(title, id = 'screen-title') {
  const heading = document.createElement('h1');
  heading.id = id;
  heading.tabIndex = -1;
  heading.textContent = title;
  return heading;
}

function screenView(...content) {
  const view = document.createElement('div');
  view.className = 'view';
  view.append(...content);
  return view;
}

function showScreen(kind, title, content, focus = true) {
  const heading = screenHeading(title);
  postcard.dataset.screen = kind;
  screenContent.replaceChildren(screenView(heading, ...content));

  if (focus) {
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function paragraph(text) {
  const element = document.createElement('p');
  element.textContent = text;
  return element;
}

function action(label, handleClick) {
  const button = actionTemplate.content.firstElementChild.cloneNode(true);
  button.querySelector('.action-label').textContent = label;
  button.addEventListener('click', handleClick);
  return button;
}

function nameList(people) {
  const list = document.createElement('ul');
  list.className = 'name-list';

  for (const person of people) {
    const item = nameCardTemplate.content.firstElementChild.cloneNode(true);
    const button = item.querySelector('button');
    button.dataset.color = person.color;
    button.querySelector('.name').textContent = person.name;
    button.addEventListener('click', () => showGreeting(person));
    list.append(item);
  }

  return list;
}

function showSelection(focus = true) {
  const remaining = greetings.filter((person) => !completed.has(person));

  if (remaining.length === 0) {
    showScreen('finished', 'Все поздравления открыты', [], focus);
    return;
  }

  const first = completed.size === 0;
  const title = first ? 'Кого поздравляем первым?' : 'Кого поздравим?';
  showScreen('selection', title, [nameList(remaining)], focus);
}

function storySlide(person, chapter, index, finish) {
  const last = index === person.chapters.length - 1;
  const heading = screenHeading(chapter.title, `story-chapter-${index + 1}`);
  const slide = document.createElement('section');
  slide.className = 'story-slide';
  slide.setAttribute('aria-labelledby', heading.id);

  const card = document.createElement('article');
  card.className = 'postcard';
  card.dataset.screen = 'greeting';
  slide.append(card);

  const paper = postcard.querySelector('.paper').cloneNode(true);
  const label = paper.querySelector('#paper-label');
  label.removeAttribute('id');
  label.textContent = last ? 'Пожелание на новый год' : 'Итоги 2026 года';
  const screen = paper.querySelector('#screen');
  screen.removeAttribute('id');

  const scene = greetingSceneTemplate.content.firstElementChild.cloneNode(true);
  const sceneArt = scene.querySelector('.scene-art');
  const stage = last ? 'wish' : index === 0 ? 'intro' : 'recap';
  scene.dataset.stage = chapter.art ?? stage;
  scene.dataset.theme = person.scene;
  const year = document.createElement('span');
  year.textContent = last ? '2027' : '2026';
  scene.querySelector('.scene-year').append(year);
  sceneArt.append(document.querySelector(`#${person.scene}`).content.cloneNode(true));
  const followerCount = sceneArt.querySelector('.follower-count');
  if (followerCount) {
    followerCount.textContent = `≈${veraStartingFollowers} → ${veraFollowers}`;
    sceneArt.querySelector('.reel-views').textContent = veraReelViews;
  }

  const messageSlot = document.createElement('div');
  const message = paragraph(chapter.text);
  message.className = 'story-fade';
  messageSlot.append(message);
  if (chapter.link) {
    const reelLink = document.createElement('a');
    reelLink.className = 'reel-link story-fade';
    reelLink.href = chapter.link;
    reelLink.target = '_blank';
    reelLink.rel = 'noopener noreferrer';
    reelLink.textContent = 'Смотреть ролик в Instagram';
    messageSlot.append(reelLink);
    scene.onclick = () => reelLink.click();
    scene.classList.add('can-open-reel');
  }
  const view = screenView(heading, messageSlot);
  if (last) view.append(action('Завершить просмотр', finish));
  screen.replaceChildren(view);
  card.append(scene, paper);
  return slide;
}

function showGreeting(person) {
  const slides = person.chapters.map((chapter, index) => storySlide(person, chapter, index, finish));
  postcard.hidden = true;
  document.body.classList.add('story-open');
  storyReader.hidden = false;
  storyNavigation.hidden = false;
  const segments = slides.map(() => document.createElement('span'));
  storyProgress.replaceChildren(...segments);
  storyProgress.setAttribute('aria-valuemax', slides.length);
  const stop = startStoryScroll(storyReader, slides, {
    onEnter: animateStoryScene,
    onChange(index) {
      const chapter = index + 1;
      segments.forEach((segment, position) => {
        segment.classList.toggle('is-filled', position <= index);
      });
      storyProgress.setAttribute('aria-valuenow', chapter);
      storyProgress.setAttribute('aria-valuetext', `Глава ${chapter} из ${slides.length}`);
      storyHint.hidden = chapter === slides.length;
      storyHint.textContent = storyHint.hidden ? '' : 'Листайте дальше';
    },
  });

  function finish() {
    stop();
    storyReader.hidden = true;
    storyNavigation.hidden = true;
    document.body.classList.remove('story-open');
    postcard.hidden = false;
    completed.add(person);
    showSelection();
  }
}

function animateStoryScene(incoming, outgoing) {
  const scene = incoming.querySelector('.greeting-scene');
  const stage = scene.dataset.stage;
  const previous = outgoing.querySelector('.greeting-scene').dataset.stage;
  if ((stage === 'recap' && previous === 'intro') || (stage === 'sea' && previous === 'recap')) {
    scene.dataset.stage = previous;
    // Commit the starting pose so the existing illustration transitions can run.
    scene.getBoundingClientRect();
    scene.dataset.stage = stage;
  }
}

function createSnow() {
  const snow = document.querySelector('#snow');
  const flakes = document.createDocumentFragment();

  for (let index = 0; index < 32; index += 1) {
    const flake = document.createElement('span');
    const duration = 13 + Math.random() * 12;
    flake.style.setProperty('--x', `${Math.random() * 100}%`);
    flake.style.setProperty('--size', `${2 + Math.random() * 4}px`);
    flake.style.setProperty('--drift', `${(Math.random() - 0.5) * 92}px`);
    flake.style.setProperty('--duration', `${duration}s`);
    flake.style.setProperty('--delay', `${-Math.random() * duration}s`);
    flake.style.setProperty('--opacity', `${0.3 + Math.random() * 0.44}`);
    flakes.append(flake);
  }

  snow.append(flakes);
}

showSelection(false);
createSnow();
