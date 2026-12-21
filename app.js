(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const STORE = { user:"collieclub_user_v1", topics:"collieclub_topics_v1", gallery:"collieclub_gallery_v1", theme:"collieclub_theme_v1" };
  const categories = [
    {id:"breed",name:"О породе колли",icon:"🐕",desc:"История, стандарты, характер и особенности."},
    {id:"training",name:"Воспитание и дрессировка",icon:"🎓",desc:"Обучение, команды и социализация."},
    {id:"care",name:"Здоровье и уход",icon:"🌿",desc:"Шерсть, профилактика и забота о питомце."},
    {id:"food",name:"Питание",icon:"🥣",desc:"Рационы, корма и полезные привычки."},
    {id:"shows",name:"Выставки и соревнования",icon:"🏆",desc:"Мероприятия, результаты и подготовка."},
    {id:"pets",name:"Наши питомцы",icon:"📸",desc:"Фотографии и истории ваших колли."}
  ];
  const starterTopics = [
    {id:"seed1",title:"Как правильно ухаживать за шерстью длинношёрстной колли?",body:"Поделитесь своим опытом ухода за шерстью. Какие расчёски и привычки оказались полезными?",category:"care",author:"Анна",created:Date.now()-7200000,likes:7,likedBy:[],comments:[{author:"Мария",text:"Главное — регулярное аккуратное расчёсывание и подходящие инструменты."},{author:"Игорь",text:"Ещё полезно приучать щенка к уходу постепенно."}]},
    {id:"seed2",title:"Знакомьтесь! Это мой первый щенок колли",body:"Наконец-то в нашей семье появился щенок колли! Расскажите, как проходили первые недели у вас.",category:"pets",author:"Максим",created:Date.now()-18000000,likes:12,likedBy:[],comments:[{author:"Ольга",text:"Поздравляю! Пусть растёт здоровым и любознательным."}]},
    {id:"seed3",title:"С какого возраста начинать обучение базовым командам?",body:"Интересно узнать, как вы выстраивали обучение и какие занятия лучше всего подошли вашим собакам.",category:"training",author:"Елена",created:Date.now()-86400000,likes:5,likedBy:[],comments:[]},
    {id:"seed4",title:"Делимся впечатлениями о выставках этого сезона",body:"Кто уже участвовал в выставках? Давайте делиться впечатлениями и фотографиями.",category:"shows",author:"Дмитрий",created:Date.now()-172800000,likes:3,likedBy:[],comments:[]}
  ];
  const starterGallery = [
    {id:"g1",src:"https://images.unsplash.com/photo-1551717743-49959800b1f6?auto=format&fit=crop&w=800&q=85",caption:"Прогулка на природе",author:"Команда Collie Club"},
    {id:"g2",src:"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=85",caption:"Новые знакомства",author:"Команда Collie Club"},
    {id:"g3",src:"https://images.unsplash.com/photo-1530281700549-e82e7bf110d6?auto=format&fit=crop&w=800&q=85",caption:"Счастливые моменты",author:"Команда Collie Club"}
  ];
  const read = (key, fallback) => { try { const v=localStorage.getItem(key); return v?JSON.parse(v):fallback; } catch { return fallback; } };
  const save = (key,value) => { try { localStorage.setItem(key,JSON.stringify(value)); } catch { toast("Не удалось сохранить данные. Возможно, хранилище браузера заполнено."); } };
  let user=read(STORE.user,null), topics=read(STORE.topics,null)||starterTopics, gallery=read(STORE.gallery,null)||starterGallery;
  let activeTopic=null, toastTimer=null;
  const esc = (v="") => String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const initials = name => (name||"?").trim().charAt(0).toUpperCase();
  const catName = id => categories.find(c=>c.id===id)?.name||"Общее";
  const dateText = time => { const diff=Date.now()-time; if(diff<60000)return "только что"; if(diff<3600000)return `${Math.floor(diff/60000)} мин. назад`; if(diff<86400000)return `${Math.floor(diff/3600000)} ч. назад`; return new Date(time).toLocaleDateString("ru-RU"); };
  function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600);}
  function openModal(html){$("#modalContent").innerHTML=html;$("#modalBackdrop").classList.remove("hidden");document.body.style.overflow="hidden";}
  function closeModal(){$("#modalBackdrop").classList.add("hidden");document.body.style.overflow="";}
  function requireUser(action){if(user){action();return;}toast("Сначала войди в аккаунт или зарегистрируйся.");authModal("register");}
  function authModal(mode="login"){
    const isReg=mode==="register";
    openModal(`<h2>${isReg?"Создать аккаунт":"С возвращением!"}</h2><p class="modal-sub">${isReg?"Заполни данные, чтобы участвовать в жизни клуба.":"Войди в локальный демо-аккаунт Collie Club."}</p>
      <form id="authForm">${isReg?`<div class="field"><label for="authName">Имя пользователя</label><input id="authName" maxlength="24" required placeholder="Например, Алексей"></div>`:""}
      <div class="field"><label for="authEmail">Электронная почта</label><input id="authEmail" type="email" required placeholder="name@example.com"></div>
      <div class="field"><label for="authPassword">Пароль</label><input id="authPassword" type="password" minlength="4" required placeholder="Не менее 4 символов"></div>
      <div class="form-error" id="authError"></div><button class="btn modal-submit" type="submit">${isReg?"Зарегистрироваться":"Войти"}</button></form>
      <button class="text-button" id="switchAuth">${isReg?"Уже есть аккаунт? Войти":"Нет аккаунта? Зарегистрироваться"}</button>
      <p class="note">Демо-режим: данные аккаунта хранятся только в этом браузере. Не используй настоящий пароль.</p>`);
    $("#authForm").addEventListener("submit",e=>{
      e.preventDefault();const email=$("#authEmail").value.trim().toLowerCase(),pass=$("#authPassword").value;
      const accounts=read("collieclub_accounts_v1",[]);
      if(isReg){
        const name=$("#authName").value.trim();
        if(name.length<2){$("#authError").textContent="Имя должно содержать хотя бы 2 символа.";return;}
        if(accounts.some(a=>a.email===email)){ $("#authError").textContent="Аккаунт с такой почтой уже есть в этом браузере.";return;}
        const account={name,email,password:pass,joined:Date.now()};accounts.push(account);save("collieclub_accounts_v1",accounts);user={name,email,joined:account.joined};
      }else{
        const account=accounts.find(a=>a.email===email&&a.password===pass);
        if(!account){$("#authError").textContent="Не удалось войти. Проверь почту и пароль или создай аккаунт.";return;}
        user={name:account.name,email:account.email,joined:account.joined};
      }
      save(STORE.user,user);closeModal();updateHeader();renderTopics();toast(isReg?"Добро пожаловать в Collie Club!":"Ты успешно вошёл!");
    });
    $("#switchAuth").addEventListener("click",()=>authModal(isReg?"login":"register"));
  }
  function updateHeader(){
    $("#loginBtn").classList.toggle("hidden",!!user);$("#registerBtn").classList.toggle("hidden",!!user);$("#profileBtn").classList.toggle("hidden",!user);
    if(user)$("#profileBtn").textContent=`☺ ${user.name}`;
  }
  function profileModal(){
    if(!user)return authModal("login");
    const mine=topics.filter(t=>t.author===user.name).length;
    openModal(`<h2>Личный кабинет</h2><div class="profile-panel"><div class="profile-avatar">${esc(initials(user.name))}</div><div><strong>${esc(user.name)}</strong><small>${esc(user.email)}</small></div></div>
      <div class="profile-stats"><div><b>${mine}</b><small>Мои темы</small></div><div><b>${topics.reduce((n,t)=>n+t.comments.length,0)}</b><small>Ответов на форуме</small></div><div><b>${topics.reduce((n,t)=>n+t.likes,0)}</b><small>Лайков у тем</small></div></div>
      <p class="modal-sub">Участник с ${new Date(user.joined||Date.now()).toLocaleDateString("ru-RU")}. Это локальный профиль текущего браузера.</p>
      <button class="btn btn-ghost" id="logoutBtn">Выйти из аккаунта</button>`);
    $("#logoutBtn").addEventListener("click",()=>{user=null;localStorage.removeItem(STORE.user);closeModal();updateHeader();toast("Ты вышел из аккаунта.");});
  }
  function renderCategories(){
    $("#categoryGrid").innerHTML=categories.map(c=>`<button class="category-card" data-category="${c.id}"><span class="category-icon">${c.icon}</span><span><strong>${esc(c.name)}</strong><small>${esc(c.desc)}</small></span></button>`).join("");
    $("#categoryFilter").innerHTML='<option value="all">Все разделы</option>'+categories.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join("");
    $("#categoryGrid").querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{$("#categoryFilter").value=b.dataset.category;renderTopics();document.querySelector("#topicList").scrollIntoView({behavior:"smooth",block:"start"});}));
  }
  function renderTopics(){
    const q=$("#searchInput").value.trim().toLowerCase(),cat=$("#categoryFilter").value,sort=$("#sortSelect").value;
    let list=topics.filter(t=>(cat==="all"||t.category===cat)&&(!q||(t.title+" "+t.body+" "+t.author).toLowerCase().includes(q)));
    list.sort((a,b)=>sort==="popular"?(b.likes+b.comments.length)-(a.likes+a.comments.length):b.created-a.created);
    $("#topicCount").textContent=topics.length;$("#topicList").innerHTML=list.map(t=>`<article class="topic-row">
      <div class="topic-avatar">${esc(initials(t.author))}</div><div class="topic-main"><a href="#" class="topic-title" data-open-topic="${t.id}">${esc(t.title)}</a><div class="topic-meta">${esc(t.author)} · ${esc(catName(t.category))} · ${dateText(t.created)}</div></div>
      <div class="topic-side"><span><strong>${t.comments.length}</strong> ответов</span><span><strong>${t.likes}</strong> ♥</span><span class="date">${dateText(t.created)}</span></div>
      <div class="topic-actions"><button class="mini-btn ${user&&t.likedBy.includes(user.email)?"active":""}" data-like="${t.id}" title="Нравится">♥</button></div></article>`).join("");
    $("#emptyState").classList.toggle("hidden",list.length!==0);$("#topicList").classList.toggle("hidden",list.length===0);
    $("#topicList").querySelectorAll("[data-open-topic]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();showTopic(a.dataset.openTopic);}));
    $("#topicList").querySelectorAll("[data-like]").forEach(b=>b.addEventListener("click",()=>likeTopic(b.dataset.like)));
  }
  function likeTopic(id){
    requireUser(()=>{const t=topics.find(x=>x.id===id);if(!t)return;const idx=t.likedBy.indexOf(user.email);if(idx>=0){t.likedBy.splice(idx,1);t.likes=Math.max(0,t.likes-1);}else{t.likedBy.push(user.email);t.likes++;}persistTopics();renderTopics();if(activeTopic===id)showTopic(id);});
  }
  function persistTopics(){save(STORE.topics,topics);}
  function showTopic(id){
    const t=topics.find(x=>x.id===id);if(!t)return;activeTopic=id;
    const canDelete=user&&t.author===user.name;
    openModal(`<span class="section-kicker">${esc(catName(t.category).toUpperCase())}</span><h2>${esc(t.title)}</h2><p class="modal-sub">Автор: ${esc(t.author)} · ${dateText(t.created)}</p>
      <div class="detail-body">${esc(t.body)}</div><div class="topic-actions"><button class="mini-btn ${user&&t.likedBy.includes(user.email)?"active":""}" id="detailLike">♥ Нравится (${t.likes})</button>${canDelete?'<button class="mini-btn" id="editTopic">Изменить</button><button class="mini-btn" id="deleteTopic">Удалить</button>':""}</div>
      <h3 style="font-size:14px;margin:22px 0 8px">Ответы (${t.comments.length})</h3>
      <div>${t.comments.length?t.comments.map(c=>`<div class="comment"><strong>${esc(c.author)}</strong><p>${esc(c.text)}</p></div>`).join(""):'<p class="modal-sub">Пока нет ответов. Будь первым!</p>'}</div>
      <form id="commentForm"><div class="field"><label for="commentText">Твой ответ</label><textarea id="commentText" required maxlength="700" placeholder="Напиши комментарий..."></textarea></div><button class="btn modal-submit" type="submit">Отправить ответ</button></form>`);
    $("#detailLike").addEventListener("click",()=>likeTopic(id));
    $("#commentForm").addEventListener("submit",e=>{e.preventDefault();requireUser(()=>{const text=$("#commentText").value.trim();if(!text)return;t.comments.push({author:user.name,text});persistTopics();showTopic(id);toast("Ответ добавлен.");});});
    if(canDelete){
      $("#deleteTopic").addEventListener("click",()=>{if(confirm("Точно удалить эту тему?")){topics=topics.filter(x=>x.id!==id);persistTopics();closeModal();renderTopics();toast("Тема удалена.");}});
      $("#editTopic").addEventListener("click",()=>topicModal(t));
    }
  }
  function topicModal(existing=null,initialCategory="breed"){
    requireUser(()=>{const editing=!!existing;
      openModal(`<h2>${editing?"Редактировать тему":"Создать обсуждение"}</h2><p class="modal-sub">${editing?"Измени заголовок или текст публикации.":"Расскажи о своём опыте, задай вопрос или начни новую тему."}</p>
      <form id="topicForm"><div class="field"><label for="topicTitle">Заголовок</label><input id="topicTitle" maxlength="100" required value="${esc(existing?.title||"")}" placeholder="О чём хочешь поговорить?"></div>
      <div class="field"><label for="topicCategory">Раздел</label><select id="topicCategory">${categories.map(c=>`<option value="${c.id}" ${(existing?.category||initialCategory)===c.id?"selected":""}>${esc(c.name)}</option>`).join("")}</select></div>
      <div class="field"><label for="topicBody">Сообщение</label><textarea id="topicBody" maxlength="3000" required placeholder="Подробности твоей темы...">${esc(existing?.body||"")}</textarea></div>
      <div class="form-error" id="topicError"></div><button class="btn modal-submit" type="submit">${editing?"Сохранить изменения":"Опубликовать тему"}</button></form>`);
      $("#topicForm").addEventListener("submit",e=>{e.preventDefault();const title=$("#topicTitle").value.trim(),body=$("#topicBody").value.trim();if(title.length<5||body.length<5){$("#topicError").textContent="Заголовок и сообщение должны содержать хотя бы 5 символов.";return;}
        if(editing){existing.title=title;existing.body=body;existing.category=$("#topicCategory").value;}else{topics.push({id:"t"+Date.now(),title,body,category:$("#topicCategory").value,author:user.name,created:Date.now(),likes:0,likedBy:[],comments:[]});}
        persistTopics();closeModal();renderTopics();toast(editing?"Изменения сохранены.":"Тема опубликована!");});
    });
  }
  function renderGallery(){
    $("#photoCount").textContent=gallery.length;
    $("#galleryGrid").innerHTML=gallery.map(g=>`<div class="gallery-card"><img src="${esc(g.src)}" alt="${esc(g.caption)}" loading="lazy"><div class="gallery-caption">${esc(g.caption)} · ${esc(g.author)}</div></div>`).join("");
  }
  function addPhotoModal(){
    requireUser(()=>openModal(`<h2>Добавить фотографию</h2><p class="modal-sub">Вставь ссылку на изображение и подпиши снимок.</p><form id="photoForm">
      <div class="field"><label for="photoUrl">Ссылка на изображение</label><input id="photoUrl" type="url" required placeholder="https://example.com/photo.jpg"></div>
      <div class="field"><label for="photoCaption">Подпись</label><input id="photoCaption" maxlength="70" required placeholder="Например, наша прогулка"></div>
      <p class="note">В демоверсии используется ссылка на картинку. Загружать файлы с устройства пока нельзя.</p><button class="btn modal-submit" type="submit">Добавить в галерею</button></form>`));
    $("#photoForm").addEventListener("submit",e=>{e.preventDefault();const src=$("#photoUrl").value.trim(),caption=$("#photoCaption").value.trim();if(!/^https?:\\/\\//i.test(src)){toast("Укажи корректную ссылку, начинающуюся с http или https.");return;}gallery.unshift({id:"g"+Date.now(),src,caption,author:user.name});save(STORE.gallery,gallery);renderGallery();closeModal();toast("Фотография добавлена.");});
  }
  $("#loginBtn").addEventListener("click",()=>authModal("login"));$("#registerBtn").addEventListener("click",()=>authModal("register"));$("#profileBtn").addEventListener("click",profileModal);
  $("#joinBtn").addEventListener("click",()=>user?profileModal():authModal("register"));
  $("#newTopicTop").addEventListener("click",()=>topicModal());$("#addPhotoBtn").addEventListener("click",addPhotoModal);
  $("#searchInput").addEventListener("input",renderTopics);$("#categoryFilter").addEventListener("change",renderTopics);$("#sortSelect").addEventListener("change",renderTopics);
  $("#modalClose").addEventListener("click",closeModal);$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
  $("#themeToggle").addEventListener("click",()=>{const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;localStorage.setItem(STORE.theme,next);$("#themeToggle").textContent=next==="dark"?"☀":"☾";});
  const savedTheme=localStorage.getItem(STORE.theme)||"light";document.documentElement.dataset.theme=savedTheme;$("#themeToggle").textContent=savedTheme==="dark"?"☀":"☾";
  $("#year").textContent=new Date().getFullYear();updateHeader();renderCategories();renderTopics();renderGallery();
})();