const characters=[
{id:"neji",name:"Неджи Хьюга",desc:"Жених · клан Хьюга",initial:"Н"},
{id:"karin",name:"Карин Узумаки",desc:"Подруга · университет",initial:"К"},
{id:"hinata",name:"Хината Хьюга",desc:"Подруга · актриса",initial:"Х"},
{id:"sakura",name:"Сакура Харуно",desc:"Медицинский факультет",initial:"С"},
{id:"ino",name:"Ино Яманака",desc:"Дизайн одежды",initial:"И"},
{id:"temari",name:"Темари Но Собаку",desc:"Преподаватель · клан Но Собаку",initial:"Т"},
{id:"gaara",name:"Гаара Но Собаку",desc:"Наследник южной части",initial:"Г"},
{id:"kankuro",name:"Канкуро Но Собаку",desc:"Продюсер · клан Но Собаку",initial:"К"},
{id:"suigetsu",name:"Суйгецу Ходзуки",desc:"Бизнес-факультет",initial:"С"},
{id:"sasuke",name:"Саске Учиха",desc:"Бизнес-факультет · клан Учиха",initial:"У"},
{id:"naruto",name:"Наруто Узумаки",desc:"Бизнес-факультет · клан Узумаки",initial:"Н"},
{id:"sai",name:"Сай Акаши",desc:"Дизайнер · продюсер",initial:"С"},
{id:"sara",name:"Сара Сутакана",desc:"Знакомая · Токио",initial:"С"},
{id:"matsuri",name:"Мацури",desc:"Знакомая · Токио",initial:"М"}
];
let app = "home";
let active = "neji";
let busy = false;
let editingRealityIndex = null;

// Состояние открытой реальности
let realityParticipants = ["neji"];
let realityLocation = null;
let realitySceneId = "reality:world";
let realityHistory = [];
let realityInitialized = false;

const groups = [
  {
    id: "girls",
    name: "Девочки без секретов",
    members: ["tenten", "sara", "hinata", "karin", "sakura", "ino", "temari", "matsuri"],
    initial: "Д",
    desc: "8 участниц"
  }
];

let activeGroup = null;
const store=JSON.parse(localStorage.getItem("pautinaChats")||"{}");
const screen=document.querySelector("#screen");
function save(){localStorage.setItem("pautinaChats",JSON.stringify(store))}
function getChat(id){if(!store[id])store[id]=[{role:"assistant",content:"Ты где, Тен-Тен?",time:"21:14"}];return store[id]}
function timeNow(){return new Date().toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"})}
function toast(s){const t=document.querySelector("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function go(a){app=a;render()}
function home(){return `<div class="eyebrow">TOKYO · 23:17 · ПОНЕДЕЛЬНИК</div><h1>Паутина масок</h1><p class="muted">Личное устройство · Тен-Тен</p><div class="notice">У тебя есть непрочитанные сообщения. Некоторые люди не любят ждать.</div><div class="apps">
<button class="app" data-go="telegram"><div class="appicon">➤</div>Telegram</button>
<button class="app" data-go="instagram"><div class="appicon">◎</div>Instagram</button>
<button class="app" data-go="contacts"><div class="appicon">♙</div>Контакты</button>
<button class="app" data-go="notes"><div class="appicon">▤</div>Заметки</button>
<button class="app" data-go="gallery"><div class="appicon">▧</div>Галерея</button>
<button class="app" data-go="settings"><div class="appicon">⚙</div>Настройки</button></div>
<div class="eyebrow">ПОСЛЕДНИЙ ДИАЛОГ</div><button class="chatlist" data-chat="neji"><div class="avatar">Н</div><div class="meta"><strong>Неджи Хьюга</strong><small>${escapeHtml((getChat("neji").at(-1)?.content||"Нет сообщений").slice(0,55))}</small></div><small>21:23</small></button>`}
function list(){return `
<div class="row">
<button class="back" data-go="home">‹</button>
<div class="grow">
<h2>Telegram</h2>
<small class="muted">Сообщения и группы</small>
</div>⌕
</div>

<div class="eyebrow">ГРУППОВЫЕ ЧАТЫ</div>

${groups.map(g=>`
<button class="chatlist" data-group="${g.id}">
<div class="avatar">${g.initial}</div>
<div class="meta">
<strong>${g.name}</strong>
<small>${g.desc}</small>
</div>
<span>›</span>
</button>
`).join("")}

<div class="eyebrow">ЛИЧНЫЕ СООБЩЕНИЯ</div>

${characters.map(c=>`
<button class="chatlist" data-chat="${c.id}">
<div class="avatar">${c.initial}</div>
<div class="meta">
<strong>${c.name}</strong>
<small>${c.desc}</small>
</div>
<span>›</span>
</button>
`).join("")}
`}
function chat(){
  const c=characters.find(x=>x.id===active);
  const msgs=getChat(active);

  return `
    <div class="chat-head">
      <button class="back" data-go="telegram">‹</button>
      <div class="avatar">${c.initial}</div>
      <div class="grow">
        <strong>${c.name}</strong>
        <div class="sub">был(а) недавно</div>
      </div>
    </div>

    <button class="primary" data-go="reality" style="width:100%;margin-bottom:12px">
      Перейти в реальность
    </button>

    <div class="notice">
      История сохраняется на этом устройстве.
    </div>

    <div class="chatlog" id="chatlog">
      ${msgs.map(m=>`
        <div class="bubble ${m.role==="user"?"me":""}">
          ${escapeHtml(m.content)}
          <div class="time">${m.time||""}</div>
        </div>
      `).join("")}
    </div>

    <div id="chatError"></div>

    <form class="composer" id="sendForm">
      <input id="message" autocomplete="off" placeholder="Сообщение…">
      <button class="send">➤</button>
    </form>
  `;
}
function reality() {
  if (!store[realitySceneId]) {
    store[realitySceneId] = [];
  }

  const history = store[realitySceneId];

  const participants = realityParticipants
    .map(id => characters.find(c => c.id === id))
    .filter(Boolean);

  return `
    <div class="reality-screen">

      <header class="reality-top">
        <button class="reality-exit" data-go="home">
          ‹ Телефон
        </button>

        <div class="reality-indicator">
          <span></span> РЕАЛЬНОСТЬ
        </div>
      </header>

      <section class="reality-scene">
        <div class="reality-scene-overlay"></div>

        <div class="reality-location">
          ${escapeHtml(realityLocation || "МЕСТО НЕ ОПРЕДЕЛЕНО")}
        </div>

        <div class="reality-scene-bottom">
          <div class="reality-date">TOKYO · JAPAN</div>

          <div class="reality-presence">
            ${participants.map(c => `
              <div class="reality-person">
                <span>${escapeHtml(c.initial)}</span>
                <small>${escapeHtml(c.name)}</small>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="reality-content">

        <div class="reality-scene-label">
          ТЕКУЩИЕ СОБЫТИЯ
        </div>

        <div class="reality-log" id="realityLog">
          ${history.length ? history.map((m, index) => `
            <article class="reality-entry">
              <div class="reality-speaker">
                ${escapeHtml(m.sender || (m.role === "user" ? "ТЕН-ТЕН" : "СОБЫТИЯ"))}
              </div>
              <div class="reality-text">
                ${escapeHtml(m.content)}
              </div>
            ${m.role === "user" ? `
  <button class="reality-edit" data-edit-reality="${index}">
    Изменить
  </button>
` : ""}
          `).join("") : `
            <div class="reality-empty">
              <div class="reality-empty-symbol">✦</div>
              <p>Мир продолжает жить.</p>
              <small>События ещё не начались.</small>
            </div>
          `}
        </div>

        <div class="reality-input-area">
          <div class="reality-input-label">ТВОИ ДЕЙСТВИЯ</div>

          <form id="realityForm" class="reality-composer">
            <textarea
              id="realityMessage"
              rows="2"
              placeholder="Что ты делаешь, говоришь или куда направляешься?"
            ></textarea>

            <button type="submit" class="reality-send">➤</button>
          </form>

          <div class="reality-hint">
            Ты находишься внутри происходящих событий.
          </div>
        </div>

      </section>
    </div>
  `;
}
function groupChat(){
  const group=groups.find(g=>g.id===activeGroup);
  const chatId="group:"+activeGroup;

  if(!store[chatId])store[chatId]=[];
  const msgs=store[chatId];

  return `
  <div class="chat-head">
    <button class="back" data-go="telegram">‹</button>
    <div class="avatar">${group.initial}</div>
    <div class="grow">
      <strong>${group.name}</strong>
      <div class="sub">8 участниц</div>
    </div>
    <span>⋮</span>
  </div>

  <div class="notice">
    Групповой чат · Тен-Тен и её подруги
  </div>

  <div class="chatlog" id="chatlog">
    ${msgs.map(m=>`
      <div class="bubble ${m.role==="user"?"me":""}">
        ${m.role!=="user"?`<strong>${escapeHtml(m.sender||"Участница")}</strong><br>`:""}
        ${escapeHtml(m.content)}
        <div class="time">${m.time||""}</div>
      </div>
    `).join("")}
  </div>

  <form class="composer" id="groupSendForm">
    <input id="groupMessage" autocomplete="off"
      placeholder="Сообщение…">
    <button class="send">➤</button>
  </form>
  `;
}
function instagram(){return `<div class="row"><button class="back" data-go="home">‹</button><h2>Instagram</h2></div><div class="row" style="justify-content:space-around;margin:16px 0"><div class="avatar">ТТ</div><div><b>tenten.fighter</b><div class="sub">Тен-Тен · дзюдо · Токио</div></div><div><b>48</b><div class="sub">публикаций</div></div></div><div class="post"><div class="fakephoto">🌃</div><div class="pad"><b>karin.uzumaki</b><p>Иногда хочется просто исчезнуть из этого города.</p><small class="muted">18 комментариев · 2 часа назад</small></div></div><div class="post"><div class="fakephoto">✦</div><div class="pad"><b>ino.yamanaka</b><p>Наконец-то увидела работы Сая Акаши. До сих пор не верю!</p><small class="muted">Открытие выставки · вчера</small></div></div>`}
function render(){document.body.classList.toggle("in-reality", app === "reality");document.querySelectorAll(".dock button").forEach(b=>b.classList.toggle("active",b.dataset.app===app));screen.innerHTML=app==="home"?home():app==="telegram"?list():app==="chat"?chat():app==="reality"?reality():app==="group"?groupChat():app==="instagram"?instagram():app==="contacts"?`<button class="back" data-go="home">‹ Назад</button><h2>Контакты</h2>${characters.map(c=>`<button class="chatlist" data-chat="${c.id}"><div class="avatar">${c.initial}</div><div class="meta"><strong>${c.name}</strong><small>${c.desc}</small></div></button>`).join("")}`:app==="notes"?`<button class="back" data-go="home">‹ Назад</button><h2>Заметки</h2><textarea id="notes" class="field" rows="9" placeholder="Личные записи…">${escapeHtml(localStorage.getItem("pautinaNotes")||"")}</textarea><p class="muted">Сохраняется автоматически.</p>`:app==="gallery"?`<button class="back" data-go="home">‹ Назад</button><h2>Галерея</h2><div class="post"><div class="fakephoto">🌧️</div><div class="pad">Токио после дождя</div></div><div class="post"><div class="fakephoto">🥋</div><div class="pad">Тренировка</div></div>`:`<button class="back" data-go="home">‹ Назад</button><h2>Настройки</h2><div class="card">Тема: тёмная<br>Хранилище: локально в браузере</div><div class="card" id="apiStatus">Проверка подключения…</div><button class="primary" id="clearChats">Очистить историю чатов</button>`;
if(app==="chat"||app==="reality"){
  const log=document.querySelector(app==="chat"?"#chatlog":"#realityLog");
  if(log)log.scrollTop=log.scrollHeight;
}
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function sendMessage(text){if(!text.trim()||busy)return;const msgs=getChat(active);msgs.push({role:"user",content:text.trim(),time:timeNow()});save();busy=true;render();try{const history=getChat(active).map(m=>({role:m.role==="user"?"user":"assistant",content:m.content}));const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({characterId:active,history})});const data=await r.json();if(!r.ok)throw new Error(data.error||"Ошибка сервера");getChat(active).push({role:"assistant",content:data.reply,time:timeNow()});save()}catch(e){getChat(active).push({role:"assistant",content:"[Ошибка подключения] "+e.message,time:timeNow()});save()}finally{busy=false;render()}}
async function sendRealityMessage(text) {
  if (!text.trim() || busy) return;

  if (!store[realitySceneId]) {
    store[realitySceneId] = [];
  }

  const history = store[realitySceneId];

  history.push({
    role: "user",
    sender: "ТЕН-ТЕН",
    content: text.trim(),
    time: timeNow()
  });

  save();
  busy = true;
  render();

  try {
    const characterId = realityParticipants[0] || "neji";

    const messages = history.map(m => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.sender ? `${m.sender}: ${m.content}` : m.content
    }));

    const r = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        characterId,
        history: messages,
        mode: "reality",
        participants: realityParticipants,
        availableCharacters: characters.map(c => c.id),
        location: realityLocation
      })
    });

    const data = await r.json();

    if (!r.ok) {
      throw new Error(data.error || "Ошибка сервера");
    }

    history.push({
      role: "assistant",
      sender: characters.find(c => c.id === characterId)?.name || "События",
      content: data.reply,
      time: timeNow()
    });

    save();

  } catch (e) {
    history.push({
      role: "assistant",
      sender: "Система",
      content: "Не удалось продолжить сцену: " + e.message,
      time: timeNow()
    });

    save();

  } finally {
    busy = false;
    render();
  }
}
async function editRealityMessage(text) {
  if (!text.trim() || busy || editingRealityIndex === null) return;

  const history = store[realitySceneId];
  const index = editingRealityIndex;

  if (!history || !history[index] || history[index].role !== "user") return;

  history.splice(index);

  history.push({
    role: "user",
    sender: "ТЕН-ТЕН",
    content: text.trim(),
    time: timeNow()
  });

  editingRealityIndex = null;
  save();

  busy = true;
  render();

  try {
    const characterId = realityParticipants[0] || "neji";

    const messages = history.map(m => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.sender ? `${m.sender}: ${m.content}` : m.content
    }));

    const r = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        characterId,
        history: messages,
        mode: "reality",
        participants: realityParticipants,
        availableCharacters: characters.map(c => c.id),
        location: realityLocation
      })
    });

    const data = await r.json();

    if (!r.ok) {
      throw new Error(data.error || "Ошибка сервера");
    }

    history.push({
      role: "assistant",
      sender: characters.find(c => c.id === characterId)?.name || "События",
      content: data.reply,
      time: timeNow()
    });

    save();

  } catch (e) {
    history.push({
      role: "assistant",
      sender: "Система",
      content: "Не удалось продолжить сцену: " + e.message,
      time: timeNow()
    });

    save();

  } finally {
    busy = false;
    render();
  }
}
async function requestGroupReply(){
  const group=groups.find(g=>g.id===activeGroup);
  if(!group)return;

  const chatId="group:"+activeGroup;
  if(!store[chatId])store[chatId]=[];
  const msgs=store[chatId];

  const previousSender=msgs.at(-1)?.sender;
  let participants=group.members.filter(id=>id!=="tenten"&&id!==previousSender);
  if(!participants.length)participants=group.members.filter(id=>id!=="tenten");

  const characterId=participants[Math.floor(Math.random()*participants.length)];
  const character=characters.find(c=>c.id===characterId);
  if(!character)return;

  const history=msgs.map(m=>({
    role:m.role,
    content:m.role==="user"?"Тен-Тен: "+m.content:(m.sender||"Участница")+": "+m.content
  }));

  const r=await fetch("/api/chat",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({characterId,history,groupChat:true})
  });

  const data=await r.json();
  if(!r.ok)throw new Error(data.error||"Ошибка сервера");

  msgs.push({
    role:"assistant",
    sender:character.name,
    content:data.reply,
    time:timeNow()
  });
  save();
}

async function sendGroupMessage(text){
  if(!text.trim()||busy)return;

  const chatId="group:"+activeGroup;
  if(!store[chatId])store[chatId]=[];
  const msgs=store[chatId];

  msgs.push({role:"user",content:text.trim(),time:timeNow()});
  save();
  busy=true;
  render();

  try{
    await requestGroupReply();
    await requestGroupReply();
  }catch(e){
    msgs.push({
      role:"assistant",
      sender:"Система",
      content:"Не удалось получить ответ: "+e.message,
      time:timeNow()
    });
    save();
  }finally{
    busy=false;
    render();
  }
}

async function spontaneousGroupMessage(){
  if(app!=="group"||busy||!activeGroup)return;

  busy=true;
  render();

  try{
    await requestGroupReply();
  }catch(e){
    console.error("Group chat error:",e);
  }finally{
    busy=false;
    if(app==="group")render();
  }
}                                                                                                                                                                                                                                                                                                              
screen.addEventListener("click",e=>{
    const editRealityBtn = e.target.closest("[data-edit-reality]");

  if (editRealityBtn) {
    if (busy) return;

    const index = Number(editRealityBtn.dataset.editReality);
    const history = store[realitySceneId] || [];
    const msg = history[index];

    if (!msg || msg.role !== "user") return;

    editingRealityIndex = index;

    const input = document.querySelector("#realityMessage");

    if (input) {
      input.value = msg.content;
      input.focus();
      input.placeholder = "Исправь своё сообщение...";
    }

    const sendButton = document.querySelector("#realityForm .reality-send");

    if (sendButton) {
      sendButton.textContent = "✓";
    }

    return;
  }
  const goBtn=e.target.closest("[data-go]");
  if(goBtn){
    activeGroup=null;
    go(goBtn.dataset.go);
    return;
  }

  const groupBtn=e.target.closest("[data-group]");
  if(groupBtn){
    activeGroup=groupBtn.dataset.group;
    go("group");
    return;
  }

  const chatBtn=e.target.closest("[data-chat]");
  if(chatBtn){
    activeGroup=null;
    active=chatBtn.dataset.chat;
    go("chat");
    return;
  }

  if(e.target.id==="clearChats"){
    if(confirm("Удалить все переписки?")){
      localStorage.removeItem("pautinaChats");
      location.reload();
    }
  }
});
screen.addEventListener("submit", e => {
  if (e.target.id === "sendForm") {
    e.preventDefault();
    const input = document.querySelector("#message");
    sendMessage(input.value);
  }

  if (e.target.id === "groupSendForm") {
    e.preventDefault();
    const input = document.querySelector("#groupMessage");
    sendGroupMessage(input.value);
  }

  if (e.target.id === "realityForm") {
  e.preventDefault();
  const input = document.querySelector("#realityMessage");

  if (editingRealityIndex !== null) {
    editRealityMessage(input.value);
  } else {
    sendRealityMessage(input.value);
  }
}
});
screen.addEventListener("input",e=>{if(e.target.id==="notes")localStorage.setItem("pautinaNotes",e.target.value)});
document.querySelectorAll(".dock button").forEach(b=>b.addEventListener("click",()=>go(b.dataset.app)));
render();
fetch("/api/status").then(r=>r.json()).then(s=>{const el=document.querySelector("#apiStatus");if(el)el.textContent=s.configured?`ИИ подключён · модель ${s.model}`:"ИИ пока не подключён. Добавь API-ключ в .env на сервере."}).catch(()=>{});
setInterval(()=>{const d=new Date();document.querySelector("#clock").textContent=d.toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"})},15000);
setInterval(()=>{
  if(app==="group"&&!busy)spontaneousGroupMessage();
},90000);
