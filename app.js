function element(tag, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function coverImage(path) {
  const image = element('img', 'cover');
  image.src = path;
  image.alt = '';
  image.width = 1280;
  image.height = 720;
  image.loading = 'lazy';
  return image;
}

function embedAddress(value) {
  if (!value) return null;
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || !['rutube.ru', 'www.rutube.ru'].includes(url.hostname)) return null;
  const match = url.pathname.match(/^\/(?:video\/(?:private\/)?|play\/embed\/)([a-f0-9]{32})\/?$/i);
  if (!match) return null;
  const result = new URL('https://rutube.ru/play/embed/' + match[1] + '/');
  const accessKey = url.searchParams.get('p');
  if (accessKey) result.searchParams.set('p', accessKey);
  return result.href;
}

function videoPanel(lesson, embedUrl) {
  const panel = element('div');
  if (!embedUrl) {
    panel.append(coverImage(lesson.cover));
    return panel;
  }

  const play = element('button', 'video-button');
  play.type = 'button';
  play.append(coverImage(lesson.cover), element('span', '', 'Смотреть видео'));
  play.addEventListener('click', () => {
    const playerAddress = new URL(embedUrl);
    playerAddress.searchParams.set('autoplay', 'true');
    const player = element('iframe', 'player');
    player.src = playerAddress.href;
    player.title = 'Видеоразбор «' + lesson.title + '»';
    player.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    player.allowFullscreen = true;
    play.replaceWith(player);
    player.focus();
  });
  const external = element('a', 'external-video', 'Открыть на RUTUBE');
  external.href = lesson.rutubeUrl;
  external.target = '_blank';
  external.rel = 'noopener noreferrer';
  panel.append(play, external);
  return panel;
}

function lessonCard(lesson) {
  const card = element('article', 'lesson');
  card.id = lesson.id;
  const embedUrl = embedAddress(lesson.rutubeUrl);
  const copy = element('div', 'lesson-copy');
  copy.append(element('h2', '', lesson.title), element('p', '', lesson.description));
  if (!embedUrl) copy.append(element('p', 'video-status', 'Видео скоро появится.'));

  const actions = element('div', 'lesson-actions');
  for (const file of lesson.files) {
    const link = element('a', 'button', file.label);
    link.href = file.path;
    link.download = '';
    actions.append(link);
  }
  copy.append(actions);
  card.append(videoPanel(lesson, embedUrl), copy);
  return card;
}

const requestedNumber = new URLSearchParams(location.search).get('number');
const activeNumber = /^(?:[1-9]|1\d|2[0-5])$/.test(requestedNumber ?? '') ? Number(requestedNumber) : 0;
const numberList = document.querySelector('#number-list');
for (let number = 1; number <= 25; number += 1) {
  const link = element('a', sections[number]?.lessons.length ? 'has-lessons' : '', String(number));
  link.href = '?number=' + number;
  link.setAttribute('aria-label', 'Задание № ' + number);
  if (activeNumber === number) link.setAttribute('aria-current', 'page');
  numberList.append(link);
}

if (activeNumber) {
  const section = sections[activeNumber];
  const heading = 'Задание № ' + activeNumber;
  document.title = heading + ' · Просто математика';
  const page = document.querySelector('#number-page');
  const header = element('header', 'number-heading');
  if (section) header.append(element('p', 'eyebrow', heading.toUpperCase()));
  header.append(element('h1', '', section?.title ?? heading));
  page.append(header);
  if (section?.lessons.length) {
    const list = element('div', 'lesson-list');
    for (const lesson of section.lessons) list.append(lessonCard(lesson));
    page.append(list);
  } else {
    page.append(element('p', 'notice', 'Уроки и памятки для этого номера появятся здесь.'));
  }
  document.querySelector('#home').hidden = true;
  page.hidden = false;
  const target = document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView();
}
