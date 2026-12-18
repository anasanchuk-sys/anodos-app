import {fullFrame, forCrop, releasePage, scanPage} from './scanner-media.mjs?v=1';
import {makeScanPdf} from './scanner-pdf.mjs?v=1';

const $ = id => document.getElementById(id);
const t = (uk, en) => document.documentElement.lang === 'en' ? en : uk;
const pages = [];
let selected = 0, busy = false, stop = false, removed = null;
let noticeVersion = 0;
const active = () => pages[selected];
const modes = document.querySelectorAll('[data-mode]');
const picker = document.querySelectorAll('[data-pick]');
const strip = $('pages');
const notice = $('notice');
const countText = (i, n) => t(`Сторінка ${i} з ${n}`, `Page ${i} of ${n}`);
const sizeText = n => n < 1e6 ? Math.ceil(n / 1000) + t(' КБ',' KB')
  : (n / 1e6).toLocaleString(document.documentElement.lang, {maximumFractionDigits:1}) + t(' МБ',' MB');

function message(text = '', error = false) {
  noticeVersion++;
  notice.hidden = !text;
  notice.classList.toggle('error', error);
  notice.textContent = text;
  if (removed) {
    releasePage(removed.page);
    removed = null;
  }
}
const issue = $('importIssue');
issue.querySelector('button').onclick = () => { issue.hidden = true; };
function resetDocument() {
  $('filename').value = '';
  $('saveCopy').checked = false;
  issue.hidden = true;
  issue.querySelector('span').textContent = '';
}
function working(label, total = 0, index = 0) {
  busy = !!label;
  $('progress').hidden = !busy;
  $('progress').querySelector('span').textContent = label || '';
  const bar = $('progress').querySelector('progress');
  if (total) { bar.max = total; bar.value = index; }
  else bar.removeAttribute('value');
  $('stop').hidden = total <= 1;
  for (const el of [$('intro'), $('editor')]) el.inert = busy;
  $('scanner').classList.toggle('loading', busy);
}
function draw(focus = false) {
  const current = active();
  $('intro').hidden = !!current;
  $('editor').hidden = !current;
  strip.replaceChildren();
  if (!current) {
    $('preview').removeAttribute('src');
    return;
  }
  $('counter').textContent = countText(selected + 1, pages.length);
  $('position').hidden = pages.length < 2;
  $('moveLabel').textContent = t('Перемістити','Move');
  issue.querySelector('button').textContent = t('Закрити','Close');
  $('preview').src = current.url;
  $('earlier').disabled = selected === 0;
  $('later').disabled = selected === pages.length - 1;
  $('checkEdges').hidden = !current.review;
  for (const button of modes) button.setAttribute('aria-pressed', button.dataset.mode === current.mode);
  strip.setAttribute('aria-label', t('Сторінки PDF', 'PDF pages'));
  pages.forEach((page, i) => {
    const button = document.createElement('button');
    const label = document.createElement('span');
    const thumb = new Image();
    thumb.alt = '';
    thumb.draggable = false;
    thumb.src = page.thumbnail;
    label.textContent = i + 1;
    button.append(thumb, label);
    button.classList.toggle('review', page.review);
    const hint = page.review ? t('. Перевірте межі', '. Check edges') : '';
    button.setAttribute('aria-label', countText(i + 1, pages.length) + hint);
    button.title = countText(i + 1, pages.length) + hint;
    button.setAttribute('aria-pressed', i === selected);
    button.onclick = () => {
      if (busy) return;
      selected = i;
      draw(true);
    };
    strip.append(button);
  });
  const item = strip.children[selected];
  if (focus) item.focus({preventScroll:true});
  const rect = item.getBoundingClientRect(), box = strip.getBoundingClientRect();
  if (rect.left < box.left || rect.right > box.right) {
    strip.scrollLeft += (rect.left + rect.right - box.left - box.right) / 2;
  }
  $('size').textContent = sizeText(pages.reduce((sum, page) => sum + page.jpeg.size, 0));
}

async function addFiles(list) {
  if (busy || !list.length || document.querySelector('dialog[open]')) return;
  const files = Array.from(list);
  const before = pages.length;
  const failed = [];
  if (!before) resetDocument();
  message();
  stop = false;
  $('stop').disabled = false;
  for (const [i, file] of files.entries()) {
    if (stop) break;
    working(t(`Обробляємо фото ${i+1} з ${files.length}`, `Processing photo ${i+1} of ${files.length}`), files.length, i);
    if (!i) $('progress').scrollIntoView({block:'nearest'});
    try {
      if (!file.size || !(/^(image\/(jpeg|png|webp|heic|heif))$/i.test(file.type) ||
          /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name))) throw new Error('Unsupported format');
      pages.push(await scanPage({file}));
    } catch { failed.push(file.name); }
  }
  if (pages.length > before) selected = before;
  working();
  draw();
  const warnings = [];
  const added = pages.length - before;
  if (added !== files.length) warnings.push(t(`Додано ${added} з ${files.length} фото.`, `Added ${added} of ${files.length} photos.`));
  if (failed.length) warnings.push(t('Не вдалося додати ', 'Could not add ') + failed.join(', ') +
    t('. Спробуйте зберегти фото у JPG та додати знову.', '. Try saving the photo as a JPG and adding it again.'));
  if (warnings.length) {
    if (pages.length) {
      issue.querySelector('span').textContent = warnings.join(' ');
      issue.hidden = false;
    } else message(warnings.join(' '), true);
  }
  if (added && pages.length > 1 && pages.some(page => page.review)) {
    message(t('Перевірте межі сторінок, позначених знаком оклику.', 'Check the edges of pages marked with an exclamation point.'));
  }
  if (!before && pages.length) $('scanner').scrollIntoView({block:'start'});
}

for (const button of picker) button.onclick = () => !busy && $(button.dataset.pick).click();
for (const input of [$('photos'), $('shot')]) {
  input.onchange = () => {
    const files = Array.from(input.files);
    input.value = '';
    addFiles(files);
  };
}
$('stop').onclick = () => { stop = true; $('stop').disabled = true; };
document.addEventListener('dragover', event => {
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  if (!busy) $('scanner').classList.add('dragging');
});
document.addEventListener('dragleave', event => {
  if (!event.relatedTarget) $('scanner').classList.remove('dragging');
});
document.addEventListener('drop', event => {
  event.preventDefault();
  $('scanner').classList.remove('dragging');
  addFiles(event.dataTransfer.files);
});
window.addEventListener('anodos:languagechange', () => { if (!busy) draw(); });

async function update(edits) {
  if (busy || !active()) return;
  message();
  working(t('Оновлюємо сторінку…', 'Updating page…'));
  try {
    const original = active();
    pages[selected] = await scanPage(original, edits);
    releasePage(original);
  } catch {
    message(t('Не вдалося обробити фото. Попередній варіант збережено.', 'Could not process the photo. The previous version is unchanged.'), true);
  } finally {
    working();
    draw();
  }
}
for (const button of modes) button.onclick = () => {
  if (active().mode !== button.dataset.mode) update({mode:button.dataset.mode});
};
$('rotatePage').onclick = () => update({rotation:(active().rotation + 90) % 360});
function move(delta) {
  const to = selected + delta;
  if (busy || !pages[to]) return;
  message();
  [pages[selected], pages[to]] = [pages[to], pages[selected]];
  selected = to;
  draw();
}
$('earlier').onclick = () => move(-1);
$('later').onclick = () => move(1);
$('deletePage').onclick = () => {
  message(t('Сторінку видалено.', 'Page removed.'));
  removed = {page:pages.splice(selected,1)[0], index:selected};
  selected = Math.max(0, Math.min(selected, pages.length - 1));
  const undo = document.createElement('button');
  undo.className = 'link';
  undo.textContent = t('Відновити', 'Undo');
  undo.onclick = () => {
    selected = removed.index;
    pages.splice(selected, 0, removed.page);
    removed = null;
    message();
    draw();
  };
  notice.append(undo);
  draw();
};
$('clear').onclick = () => $('discard').showModal();
$('confirmClear').onclick = () => {
  $('discard').close();
  message();
  pages.splice(0).forEach(releasePage);
  selected = 0;
  resetDocument();
  draw();
};
document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});
const large = $('detail').querySelector('img');
$('inspect').onclick = () => {
  large.src = active().url;
  large.classList.remove('zoomed');
  $('detail').showModal();
  large.parentElement.scrollTo(0,0);
};
large.onclick = () => large.classList.toggle('zoomed');
$('detail').onclose = () => large.removeAttribute('src');

// Four handles modify a temporary, convex quadrilateral in the unrotated photo.
const surface = $('surface'), handles = surface.querySelectorAll('button');
let points;
function showPoints(corners) {
  points = corners;
  points.forEach(({x,y}, i) => {
    handles[i].style.left = x * 100 + '%';
    handles[i].style.top = y * 100 + '%';
  });
  const path = points.map(({x,y}) => x * 100 + ',' + y * 100).join(' L');
  $('mask').setAttribute('d', 'M0 0H100V100H0Z M' + path + 'Z');
}
function adjust(i, x, y) {
  const clamp = v => Math.min(1, Math.max(0, v));
  const next = points.slice();
  next[i] = {x:clamp(x), y:clamp(y)};
  const valid = next.every((p,k) => {
    const q = next[(k+1)%4], r = next[(k+2)%4];
    return (q.x-p.x)*(r.y-q.y) - (q.y-p.y)*(r.x-q.x) > 0.008 && Math.hypot(q.x-p.x,q.y-p.y) > 0.055;
  });
  if (valid) showPoints(next);
}
handles.forEach((handle, i) => {
  let grab;
  handle.onpointerdown = event => {
    if (!event.isPrimary) return;
    const rect = surface.getBoundingClientRect();
    grab = {x:event.clientX - points[i].x * rect.width, y:event.clientY - points[i].y * rect.height};
    handle.setPointerCapture(event.pointerId);
  };
  handle.onpointermove = event => {
    if (!grab || !handle.hasPointerCapture(event.pointerId)) return;
    const rect = surface.getBoundingClientRect();
    adjust(i, (event.clientX - grab.x) / rect.width, (event.clientY - grab.y) / rect.height);
  };
  handle.onlostpointercapture = () => { grab = null; };
  handle.onkeydown = event => {
    const delta = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[event.key];
    if (!delta) return;
    event.preventDefault();
    const step = event.shiftKey ? 0.02 : 0.002;
    adjust(i, points[i].x + delta[0]*step, points[i].y + delta[1]*step);
  };
});
$('cropPage').onclick = async () => {
  if (busy) return;
  message();
  working(t('Відкриваємо фото…', 'Opening photo…'));
  try {
    $('raw').src = await forCrop(active().file);
    await $('raw').decode();
    $('auto').disabled = !active().auto;
    showPoints(active().corners);
    $('bounds').showModal();
  } catch {
    clearRaw();
    message(t('Не вдалося відкрити фото.', 'Could not open the photo.'), true);
  } finally { working(); }
};
function clearRaw() {
  if ($('raw').hasAttribute('src')) URL.revokeObjectURL($('raw').src);
  $('raw').removeAttribute('src');
}
$('bounds').onclose = clearRaw;
$('auto').onclick = () => showPoints(active().auto);
$('all').onclick = () => showPoints(fullFrame());
$('apply').onclick = () => {
  $('bounds').close();
  update({corners:points, review:false});
};

$('export').onclick = async () => {
  if (busy || !pages.length) return;
  const safe = $('filename').value.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/\.pdf$/i, '').replace(/[ .]+$/, '');
  const name = (safe || t('Скан','Scan') + '-' + new Date().toISOString().slice(0,10)) + '.pdf';
  const save = $('saveCopy').checked;
  try {
    // Keep the download synchronous with the user's tap, including on mobile.
    const file = makeScanPdf(pages);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = name;
    a.dataset.documentCopy = 'true';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    if (save) {
      const version = noticeVersion;
      try {
        await window.AnodosDocuments.save(file, name, 'scanner');
        if (version === noticeVersion) message(t('Копію збережено в «Мої документи» у цьому браузері.', 'A copy is in “My documents” in this browser.'));
      } catch {
        if (version === noticeVersion) message(t('PDF створено, але зберегти копію в браузері не вдалося.', 'PDF created, but the browser could not save a copy.'), true);
      }
    }
  } catch {
    message(t('Не вдалося зібрати PDF. Спробуйте зменшити кількість сторінок.', 'Could not create the PDF. Try fewer pages.'), true);
  }
};
