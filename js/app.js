const products = [
  {id:1,name:"Наушники Андреева Pro",category:"audio",price:8990,oldPrice:10990,image:"headphones.webp",badge:"Выбор",popular:20,stock:true},
  {id:2,name:"Экшн-камера Pro",category:"wearables",price:18990,oldPrice:22990,image:"action-camera.webp",badge:"-17%",popular:10,stock:true},
  {id:3,name:"Наушники Studio",category:"audio",price:12990,oldPrice:15990,image:"headphones.webp",badge:"-19%",popular:9,stock:true},
  {id:4,name:"Умная колонка Home",category:"home",price:7990,oldPrice:null,image:"smart-speaker.webp",badge:"Хит",popular:8,stock:true},
  {id:5,name:"Смарт-часы Active",category:"wearables",price:9990,oldPrice:11990,image:"smart-watch.webp",badge:"-16%",popular:10,stock:true},
  {id:6,name:"Наушники Air",category:"audio",price:5990,oldPrice:null,image:"earbuds.webp",badge:"Новинка",popular:7,stock:true},
  {id:7,name:"Ноутбук Slim 14",category:"computers",price:74990,oldPrice:82990,image:"laptop.webp",badge:"-10%",popular:9,stock:false},
  {id:8,name:"Колонка Travel",category:"audio",price:4990,oldPrice:null,image:"portable-speaker.webp",badge:"",popular:6,stock:true},
  {id:9,name:"Лампа Desk Light",category:"home",price:3490,oldPrice:4290,image:"desk-lamp.webp",badge:"-19%",popular:5,stock:true},
  {id:10,name:"Камера Mini",category:"wearables",price:14990,oldPrice:null,image:"action-camera.webp",badge:"",popular:4,stock:true},
  {id:11,name:"Колонка Mini",category:"home",price:4290,oldPrice:null,image:"smart-speaker.webp",badge:"Новинка",popular:5,stock:true},
  {id:12,name:"Ноутбук Air 13",category:"computers",price:68990,oldPrice:73990,image:"laptop.webp",badge:"-7%",popular:7,stock:true}
];
const $ = s => document.querySelector(s);
const money = n => `${n.toLocaleString("ru-RU")} ₽`;
let category = "", page = 1, cart = [];
const grid = $("#productGrid"), count = $("#resultsCount"), pagination = $("#pagination");

function filtered() {
  const q = $("#catalogSearch").value.trim().toLocaleLowerCase("ru");
  const min = Number($("#minPrice").value) || 0, max = Number($("#maxPrice").value) || Infinity;
  const slider = Number($("#priceRange").value), sort = $("#sortSelect").value;
  return products
    .filter(p => (!category || p.category === category) && p.name.toLocaleLowerCase("ru").includes(q) && p.price >= min && p.price <= Math.min(max, slider) && (!$("#inStock").checked || p.stock))
    .sort((a,b) => sort==="price-asc" ? a.price-b.price : sort==="price-desc" ? b.price-a.price : sort==="name" ? a.name.localeCompare(b.name,"ru") : b.popular-a.popular);
}

function card(p) {
  return `<article class="product-card"><div class="product-media"><img src="img/${p.image}" alt="${p.name}" width="400" height="400" loading="lazy">${p.badge?`<span class="product-badge">${p.badge}</span>`:""}</div><div class="product-info"><h3 class="product-title">${p.name}</h3><p class="product-price">${money(p.price)}${p.oldPrice?`<span class="old-price">${money(p.oldPrice)}</span>`:""}</p><div class="card-actions"><button class="add-button" data-add="${p.id}">В корзину</button><button class="details-button" data-details="${p.id}">Подробнее</button></div></div></article>`;
}

function render() {
  const list = filtered(), pages = Math.max(1, Math.ceil(list.length / 9));
  page = Math.min(page, pages);
  const visible = list.slice((page - 1) * 9, page * 9);
  grid.innerHTML = visible.length ? visible.map(card).join("") : `<p class="empty-state">Ничего не найдено.</p>`;
  count.textContent = `Показано ${visible.length} из ${list.length} товаров`;
  pagination.innerHTML = pages > 1 ? Array.from({length:pages},(_,i)=>`<button data-page="${i+1}" ${page===i+1?'aria-current="page"':""}>${i+1}</button>`).join("") : "";
}

function addToCart(id) {
  const p = products.find(x => x.id === id), found = cart.find(x => x.id === id);
  found ? found.qty++ : cart.push({...p, qty: 1});
  renderCart();
  $("#toast").classList.add("show");
  setTimeout(() => $("#toast").classList.remove("show"), 1700);
}

function renderCart() {
  $("#cartCount").textContent = cart.reduce((s,p) => s + p.qty, 0);
  $("#cartItems").innerHTML = cart.length ? cart.map(p => `<div class="cart-row"><img src="img/${p.image}" alt=""><div>${p.name}<br><span class="muted">${p.qty} × ${money(p.price)}</span></div><button data-remove="${p.id}">Удалить</button></div>`).join("") : `<p class="muted">Корзина пока пуста.</p>`;
  $("#cartTotal").textContent = money(cart.reduce((s,p) => s + p.price * p.qty, 0));
}

function openCart() { $("#miniCart").classList.add("open"); $("#overlay").classList.add("open"); $("#miniCart").setAttribute("aria-hidden","false"); }
function closeCart() { $("#miniCart").classList.remove("open"); $("#overlay").classList.remove("open"); $("#miniCart").setAttribute("aria-hidden","true"); }

function showDetails(id) {
  const p = products.find(x => x.id === id);
  $("#dialogContent").innerHTML = `<div class="dialog-product"><img src="img/${p.image}" alt="${p.name}"><div><p class="eyebrow">Simple selection</p><h2>${p.name}</h2><p class="product-price">${money(p.price)}</p><p class="muted">Гарантия 1 год. Быстрая доставка.</p><br><button class="add-button" data-add="${p.id}">Добавить в корзину</button></div></div>`;
  $("#productDialog").showModal();
}

grid.addEventListener("click", e => { const a=e.target.closest("[data-add]"), d=e.target.closest("[data-details]"); if(a)addToCart(Number(a.dataset.add)); if(d)showDetails(Number(d.dataset.details)); });
pagination.addEventListener("click", e => { if(e.target.dataset.page){ page=Number(e.target.dataset.page); render(); $("#catalog").scrollIntoView({behavior:"smooth"}); } });
$("#cartItems").addEventListener("click", e => { if(e.target.dataset.remove){ cart=cart.filter(p=>p.id!==Number(e.target.dataset.remove)); renderCart(); } });
$("#cartTrigger").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
$("#overlay").addEventListener("click", closeCart);
$("#dialogClose").addEventListener("click", () => $("#productDialog").close());
$("#catalogSearch").addEventListener("input", () => { page=1; render(); });
$("#sortSelect").addEventListener("change", () => { page=1; render(); });
["minPrice","maxPrice","inStock"].forEach(id => $("#"+id).addEventListener("input", () => { page=1; render(); }));
$("#priceRange").addEventListener("input", e => { $("#maxPrice").value = e.target.value==="100000" ? "" : e.target.value; page=1; render(); });
document.querySelectorAll('input[name="category"]').forEach(el => el.addEventListener("change", e => { category=e.target.value; page=1; render(); }));
$("#resetFilters").addEventListener("click", () => { $("#catalogSearch").value=""; $("#minPrice").value=""; $("#maxPrice").value=""; $("#priceRange").value=100000; $("#inStock").checked=false; $("#sortSelect").value="popular"; document.querySelector('input[name="category"][value=""]').checked=true; category=""; page=1; render(); });
$("#filterToggle").addEventListener("click", () => $("#filters").classList.toggle("open"));
$("#closeFilters").addEventListener("click", () => $("#filters").classList.remove("open"));
$("#menuToggle").addEventListener("click", () => { const open=$("#mainNav").classList.toggle("open"); $("#menuToggle").setAttribute("aria-expanded",String(open)); });
render();
renderCart();