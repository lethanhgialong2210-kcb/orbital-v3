// Entry point: wires modules together. Nothing imports app.js.
import { $, state, icons } from './state.js';
import { initAuthForm, watchAuth, signOut } from './auth.js';
import { loadProfile, renderBgUI, initCustomizer, renderOwnProfile, renderDrawerProfile } from './profile.js';
import { loadConvs, renderList, initConversations } from './conversations.js';
import { initChat, leaveChat, updateHeader } from './chat.js';
import { trackPresence, stopPresence } from './realtime.js';
import { initReactions } from './reactions.js';
import { initOrbitals } from './orbital.js';
import { initHub, renderHub, closeAll } from './hub.js';

function initNavigation() {
  const drawer = $('#drawer'); let view = document.querySelector('.nav.on');   // last Messages/Contacts/Discover view
  const mark = b => { document.querySelectorAll('.nav').forEach(n => n.classList.remove('on')); b.classList.add('on'); };
  $('#openDrawer').onclick = () => { if (state.cur) renderDrawerProfile(); drawer.classList.add('open'); };
  $('#closeDrawer').onclick = () => { drawer.classList.remove('open'); mark(view); };
  $('#logout').onclick = signOut;
  $('#dock [data-v="list"]')?.addEventListener('click', () => { $('#panel').classList.add('hub-open'); $('#search').focus(); });
  document.querySelectorAll('.nav[data-v]').forEach(b => b.onclick = () => {
    mark(b);
    if (b.dataset.v === 'me' || b.dataset.v === 'set') { if (b.dataset.v === 'me') renderOwnProfile(); drawer.classList.add('open'); return; }
    view = b; $('#pTitle').textContent = b.dataset.tip; if (b.dataset.v === 'find') $('#search').focus();
  });
}
async function start(user) {
  if (state.me?.id === user.id) return;
  state.me = user; $('#auth').hidden = true; $('#app').hidden = false;
  await loadProfile(); await loadConvs(); renderHub();
  trackPresence(user.id, online => { state.online = online; renderList(); updateHeader(); });
  renderBgUI(); icons();
}
function stop() {
  state.me = null; state.cur = null; leaveChat(); stopPresence();
  $('#app').hidden = true; $('#auth').hidden = false; $('#room').hidden = true; $('#empty').hidden = false;
}
initAuthForm(); initNavigation(); initCustomizer(); initConversations(); initChat(); initReactions(); initOrbitals(); initHub();
document.addEventListener('orbital:select-conversation', e => { import('./conversations.js').then(({ openConv }) => openConv(e.detail)); });
icons();
watchAuth(start, stop);
