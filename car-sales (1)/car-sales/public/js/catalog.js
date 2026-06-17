let currentUser = null;        
let allCarsData = [];         
let showOnlyFavorites = false;   

function getFavorites() {
  return (currentUser && currentUser.favorites) ? currentUser.favorites : [];
}

async function toggleFavorite(carId, btnElement) {
  if (!currentUser) { 
    alert('Щоб додавати авто в обрані, увійдіть в акаунт!'); 
    return; 
  }
  try {
    btnElement.classList.toggle('active');
    
    const res = await fetch(`/api/cars/${carId}/favorite`, { 
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (res.ok) {
      const data = await res.json();
      currentUser.favorites = data.favorites || []; 
      if (showOnlyFavorites && !currentUser.favorites.includes(carId)) {
        document.getElementById('btn-search')?.click(); 
      }
    } else {
      btnElement.classList.toggle('active'); 
      console.error('Помилка сервера:', res.status);
      alert('Не вдалося зберегти в обране на сервері.');
    }
  } catch (err) { 
    btnElement.classList.toggle('active'); 
    alert('Помилка мережі при спробі додати в обране.'); 
  }
}

function canDelete(car) {
  if (!currentUser) return false;
  if (currentUser.role === 'admin') return true; 
  return car.ownerId === currentUser._id || car.ownerId === currentUser.id;
}

const formatUSD = (n) => new Intl.NumberFormat('en-US').format(n).replace(/,/g, ' ');
const formatUAH = (n) => new Intl.NumberFormat('uk-UA').format(n * 40.5).replace(/,/g, ' '); 

const getFuelName = (f) => ({ 'petrol':'Бензин', 'diesel':'Дизель', 'hybrid':'Гібрид', 'electric':'Електро', 'gas':'Газ' }[f] || 'Бензин');
const getTransName = (t) => ({ 'automatic':'Автомат', 'semi-automatic':'Робот', 'manual':'Механіка' }[t] || 'Механіка');
const getCatName = (c) => ({ 'passenger':'Легкова', 'commercial':'Комерційна', 'suv':'Позашляховик', 'truck':'Вантажівка' }[c] || 'Авто');

function createCard(car) {
  const card = document.createElement('article');
  card.className = 'car-card';

  let actionButtons = '';
  if (canDelete(car)) {
    actionButtons = `
      <div class="card-actions">
        <button class="action-btn edit-btn" data-id="${car._id}">✎</button>
        <button class="action-btn delete btn-delete" data-id="${car._id}">✕</button>
      </div>
    `;
  }

  const iconMileage = `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>`;
  const iconCity = `<svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`;
  const isFav = getFavorites().includes(car._id);
  const heartSvg = `<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;

  card.innerHTML = `
    <div class="card-image">
      ${car.images && car.images[0] 
        ? `<img src="${car.images[0]}" alt="${car.make}" loading="lazy"/>` 
        : `<div style="display:flex;height:100%;align-items:center;justify-content:center;color:#555;">[ БЕЗ ФОТО ]</div>`}
      <button class="btn-favorite ${isFav ? 'active' : ''}" data-id="${car._id}">${heartSvg}</button>
      <div class="vin-badge">✓ Перевірений VIN</div>
    </div>
    <div class="card-body">
      <div class="card-title">${car.make} ${car.model} ${car.year}</div>
      <div class="card-prices">
        <span class="price-usd">${formatUSD(car.price)} $</span>
        <span class="price-uah">${formatUAH(car.price)} грн</span>
      </div>
      <ul class="card-specs">
        <li>${iconMileage} ${(car.mileage || 0)} тис. км</li>
        <li>${iconCity} Тернопіль</li>
      </ul>
      <div class="card-footer">
        <span class="city-tag">${car.ownerName || 'Автодилер'}</span>
        ${actionButtons}
      </div>
      <button class="btn-view">Детальніше</button>
    </div>
  `;

  const btnFav = card.querySelector('.btn-favorite');
  if (btnFav) {
    btnFav.addEventListener('click', (e) => {
      e.preventDefault();   
      e.stopPropagation();  
      toggleFavorite(car._id, btnFav);
    });
  }

  const delBtn = card.querySelector('.btn-delete');
  if (delBtn) delBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (!confirm(`Видалити оголошення ${car.make}?`)) return;
    const res = await fetch(`/api/cars/${car._id}`, { method: 'DELETE' });
    if (res.ok) { card.style.opacity = '0'; setTimeout(() => card.remove(), 300); }
  });

  const editBtn = card.querySelector('.edit-btn');
  if (editBtn) editBtn.addEventListener('click', (e) => { e.stopPropagation(); openEditModal(car); });
  card.querySelector('.btn-view').addEventListener('click', () => openCarDetailPage(car));

  return card;
}

function openCarDetailPage(car) {
  document.getElementById('main-catalog-view').style.display = 'none'; 
  document.getElementById('car-detail-page').style.display = 'block';   
  window.scrollTo(0, 0); 

  document.getElementById('detail-title').textContent = `${car.make} ${car.model} ${car.year}`;
  
  const fuel = getFuelName(car.fuelType);
  const trans = getTransName(car.transmission);
  const cat = getCatName(car.category);
  
  document.getElementById('detail-subtitle').textContent = `${(car.mileage || 0)} тис. км • ${trans} • ${fuel} • Україна, Тернопіль`;
  document.getElementById('vin-item-name').textContent = `${car.make} ${car.model} ${car.year}`;
  document.getElementById('detail-description').textContent = car.description || 'Опис відсутній.';
  
  document.getElementById('spec-year').textContent = car.year;
  document.getElementById('spec-mileage').textContent = `${(car.mileage || 0)} тис. км`;
  document.getElementById('spec-fuel').textContent = fuel;
  document.getElementById('spec-trans').textContent = trans;
  document.getElementById('spec-category').textContent = cat;

  document.getElementById('detail-price-usd').textContent = `${formatUSD(car.price)} $`;
  document.getElementById('detail-price-uah').textContent = `${formatUAH(car.price)} грн`;
  document.getElementById('detail-owner-name').textContent = car.ownerName || 'Автодилер';
  
  const imgBox = document.getElementById('detail-image');
  imgBox.innerHTML = ''; 

  if (car.images && car.images.length > 0) {
    const mainDiv = document.createElement('div');
    mainDiv.className = 'gallery-main';
    mainDiv.innerHTML = `<img id="main-gallery-img" src="${car.images[0]}">`;
    imgBox.appendChild(mainDiv);

    if (car.images.length > 1) {
      const thumbContainer = document.createElement('div');
      thumbContainer.className = 'gallery-thumbnails';

      car.images.forEach((url, index) => {
        const thumb = document.createElement('div');
        thumb.className = `thumbnail ${index === 0 ? 'active' : ''}`;
        thumb.innerHTML = `<img src="${url}">`;
        
        thumb.addEventListener('click', () => {
           document.getElementById('main-gallery-img').src = url;
           document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
           thumb.classList.add('active');
        });
        thumbContainer.appendChild(thumb);
      });
      imgBox.appendChild(thumbContainer);
    }
  } else {
    imgBox.innerHTML = `<div style="display:flex;height:450px;align-items:center;justify-content:center;background:rgba(255,255,255,0.05);border-radius:12px;">[ БЕЗ ФОТО ]</div>`;
  }

  const chatBtn = document.getElementById('btn-open-chat');
  if (chatBtn) {
    chatBtn.onclick = () => {
      if (!currentUser) { alert('Увійдіть в акаунт, щоб написати продавцю!'); return; }
      if (currentUser._id === car.ownerId || currentUser.id === car.ownerId) { alert('Це ваше власне авто!'); return; }
      openChat(car.ownerId, car.ownerName || 'Продавець');
    };
  }
}

document.getElementById('btn-back-to-catalog')?.addEventListener('click', () => {
  document.getElementById('car-detail-page').style.display = 'none';
  document.getElementById('main-catalog-view').style.display = 'block';
});

document.getElementById('btn-show-phone')?.addEventListener('click', function() {
  this.textContent = '+38 (097) 123-45-67';
});

function renderCarsList(carsToRender) {
  const grid = document.getElementById('car-grid');
  grid.innerHTML = '';
  if (carsToRender.length === 0) {
    grid.innerHTML = '<p class="empty-state">Оголошень не знайдено.</p>';
    return;
  }
  const fragment = document.createDocumentFragment();
  carsToRender.forEach(car => fragment.appendChild(createCard(car)));
  grid.appendChild(fragment);
}

document.getElementById('btn-search')?.addEventListener('click', () => {
  const text = document.getElementById('filter-text').value.toLowerCase();
  const category = document.getElementById('filter-category').value;
  const fuel = document.getElementById('filter-fuel').value;
  const transmission = document.getElementById('filter-transmission').value;
  const minYear = parseInt(document.getElementById('filter-year-min').value) || 0;
  const maxYear = parseInt(document.getElementById('filter-year-max').value) || 9999;
  const sortBy = document.getElementById('sort-select').value;
  const favs = getFavorites(); 

  let filtered = allCarsData.filter(car => {
    const matchText = car.make.toLowerCase().includes(text) || car.model.toLowerCase().includes(text);
    const matchCat = category === 'all' || car.category === category;
    const matchFuel = fuel === 'all' || car.fuelType === fuel;
    const matchTrans = transmission === 'all' || car.transmission === transmission;
    const matchYear = car.year >= minYear && car.year <= maxYear;
    const matchFav = showOnlyFavorites ? favs.includes(car._id) : true;
    return matchText && matchCat && matchFuel && matchTrans && matchYear && matchFav;
  });

  if (sortBy === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  if (sortBy === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  renderCarsList(filtered);
});

document.getElementById('btn-toggle-favorites')?.addEventListener('click', (e) => {
  if (!currentUser) { alert('Увійдіть в акаунт!'); return; }
  showOnlyFavorites = !showOnlyFavorites; 
  const btn = e.currentTarget;
  if (showOnlyFavorites) {
    btn.textContent = 'Показати всі авто';
  } else {
    btn.textContent = 'Показати обрані';
  }
  document.getElementById('btn-search').click();
});

document.getElementById('btn-reset')?.addEventListener('click', () => {
  document.getElementById('filter-text').value = '';
  document.getElementById('filter-category').value = 'all';
  document.getElementById('filter-fuel').value = 'all';
  document.getElementById('filter-transmission').value = 'all';
  document.getElementById('filter-year-min').value = '';
  document.getElementById('filter-year-max').value = '';
  document.getElementById('sort-select').value = 'newest';
  
  showOnlyFavorites = false; 
  renderCarsList(allCarsData); 
});

async function loadCars() {
  try {
    const [user, res] = await Promise.all([getCurrentUser(), fetch('/api/cars')]);
    currentUser = user;
    if (currentUser) { document.getElementById('actions-bar').style.display = 'block'; }
    if (!res.ok) throw new Error(`Помилка сервера`);
    allCarsData = await res.json(); 
    renderCarsList(allCarsData); 
  } catch (err) {
    document.getElementById('car-grid').innerHTML = `<p class="error-text">Помилка: ${err.message}</p>`;
  }
}

const addModal = document.getElementById('add-car-modal');
const addForm = document.getElementById('add-car-form');

document.getElementById('btn-open-add-modal')?.addEventListener('click', () => {
  document.getElementById('modal-title').textContent = 'Нове оголошення';
  document.getElementById('edit-car-id').value = ''; 
  if (addForm) addForm.reset();
  if (addModal) addModal.style.display = 'flex';
});

document.getElementById('close-add-modal')?.addEventListener('click', () => { if (addModal) addModal.style.display = 'none'; });

function openEditModal(car) {
  document.getElementById('modal-title').textContent = 'Редагувати оголошення';
  document.getElementById('edit-car-id').value = car._id; 
  document.getElementById('make').value = car.make;
  document.getElementById('model').value = car.model;
  document.getElementById('year').value = car.year;
  document.getElementById('price').value = car.price;
  document.getElementById('mileage').value = car.mileage || 0;
  document.getElementById('category').value = car.category;
  document.getElementById('fuelType').value = car.fuelType || 'petrol';
  document.getElementById('transmission').value = car.transmission || 'manual';
  document.getElementById('description').value = car.description || '';
  
  document.getElementById('image-url').value = (car.images && car.images.length > 0) ? car.images.join(', ') : '';
  
  if (addModal) addModal.style.display = 'flex';
}

addForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const carId = document.getElementById('edit-car-id').value;
  const isEditing = !!carId; 
  
  const urlsString = document.getElementById('image-url').value;
  const imagesArray = urlsString.split(',').map(url => url.trim()).filter(Boolean);

  const carData = {
    make: document.getElementById('make').value,
    model: document.getElementById('model').value,
    year: parseInt(document.getElementById('year').value),
    price: parseInt(document.getElementById('price').value),
    mileage: parseInt(document.getElementById('mileage').value),
    category: document.getElementById('category').value,
    fuelType: document.getElementById('fuelType').value,
    transmission: document.getElementById('transmission').value,
    description: document.getElementById('description').value,
    images: imagesArray 
  };

  try {
    const url = isEditing ? `/api/cars/${carId}` : '/api/cars';
    const method = isEditing ? 'PUT' : 'POST';
    const res = await fetch(url, { method: method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(carData) });
    if (res.ok) {
      if (addModal) addModal.style.display = 'none';
      if (addForm) addForm.reset();
      loadCars(); 
    } else { alert('Помилка збереження.'); }
  } catch (err) { alert('Помилка мережі.'); }
});

renderAuthNav().then(() => loadCars());

// ============================================================
// ІНТЕГРАЦІЯ: ЛОГІКА ВНУТРІШНЬОГО ЧАТУ
// ============================================================
let currentChatUserId = null;
const chatModal = document.getElementById('chat-modal');
const chatHistory = document.getElementById('chat-history');
const chatForm = document.getElementById('chat-form');

document.getElementById('close-chat-modal')?.addEventListener('click', () => { 
  if (chatModal) chatModal.style.display = 'none'; 
});

async function openChat(sellerId, sellerName) {
  currentChatUserId = sellerId;
  const titleEl = document.getElementById('chat-title');
  if (titleEl) titleEl.textContent = `Чат: ${sellerName}`;
  
  if (chatHistory) chatHistory.innerHTML = '<div style="color:#666; text-align:center; padding:40px 20px;">Завантаження...</div>';
  if (chatModal) chatModal.style.display = 'flex';

  try {
    const res = await fetch(`/api/messages/${sellerId}`);
    if (!res.ok) throw new Error('Помилка завантаження');
    const messages = await res.json();
    
    if (!chatHistory) return;
    chatHistory.innerHTML = '';
    
    if (messages.length === 0) {
      chatHistory.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; color:#666;">
          <p style="margin:0; font-size: 0.95rem;">Немає повідомлень. Напишіть першим.</p>
        </div>`;
    } else {
      messages.forEach(msg => {
        const isMyMsg = msg.senderId === currentUser._id || msg.senderId === currentUser.id;
        
        const msgContainer = document.createElement('div');
        msgContainer.style.display = 'flex';
        msgContainer.style.flexDirection = 'column';
        msgContainer.style.maxWidth = '85%';
        msgContainer.style.alignSelf = isMyMsg ? 'flex-end' : 'flex-start';
        msgContainer.style.marginBottom = '8px';

        const msgDiv = document.createElement('div');
        msgDiv.style.padding = '12px 16px';
        msgDiv.style.wordBreak = 'break-word';
        msgDiv.style.fontSize = '0.95rem';
        msgDiv.style.lineHeight = '1.4';
        msgDiv.style.boxShadow = '0 2px 5px rgba(0,0,0,0.1)';
        
        if (isMyMsg) {
          msgDiv.style.background = 'linear-gradient(135deg, #ff9900, #ff7b00)';
          msgDiv.style.color = '#fff';
          msgDiv.style.borderRadius = '18px 18px 4px 18px'; 
        } else {
          msgDiv.style.background = '#222228';
          msgDiv.style.color = '#e0e0e0';
          msgDiv.style.borderRadius = '18px 18px 18px 4px'; 
          msgDiv.style.border = '1px solid rgba(255,255,255,0.05)';
        }
        msgDiv.textContent = msg.text;

        const timeDiv = document.createElement('div');
        timeDiv.style.fontSize = '0.7rem';
        timeDiv.style.color = '#555';
        timeDiv.style.marginTop = '4px';
        timeDiv.style.alignSelf = isMyMsg ? 'flex-end' : 'flex-start';
        timeDiv.style.padding = '0 4px';
        
        const date = new Date(msg.createdAt || Date.now());
        timeDiv.textContent = date.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });

        msgContainer.appendChild(msgDiv);
        msgContainer.appendChild(timeDiv);
        chatHistory.appendChild(msgContainer);
      });
      chatHistory.scrollTop = chatHistory.scrollHeight; 
    }
  } catch (err) {
    if (chatHistory) chatHistory.innerHTML = '<div style="color:red; text-align:center; padding:40px 20px;">Помилка завантаження історії чату</div>';
  }
}

chatForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text || !currentChatUserId) return;

  try {
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receiverId: currentChatUserId, text })
    });
    
    if (res.ok) {
      input.value = '';
      const currentTitle = document.getElementById('chat-title')?.textContent.replace('Чат: ', '') || 'Продавець';
      openChat(currentChatUserId, currentTitle); 
    }
  } catch (err) {
    alert('Не вдалося надіслати повідомлення.');
  }
});

// ============================================================
// ІНТЕГРАЦІЯ: СПИСОК ДІАЛОГІВ
// ============================================================
const dialogsModal = document.getElementById('dialogs-modal');
const dialogsList = document.getElementById('dialogs-list');

document.getElementById('close-dialogs-modal')?.addEventListener('click', () => {
  if (dialogsModal) dialogsModal.style.display = 'none';
});

document.addEventListener('click', async (e) => {
  if (e.target && e.target.id === 'btn-open-dialogs') {
    if (!currentUser) return;
    
    if (dialogsList) dialogsList.innerHTML = '<div style="color:#666; text-align:center; padding:40px 20px;">Завантаження...</div>';
    if (dialogsModal) dialogsModal.style.display = 'flex';

    try {
      const res = await fetch('/api/messages/dialogs/list');
      if (!res.ok) throw new Error('Помилка');
      const dialogs = await res.json();

      if (dialogsList) dialogsList.innerHTML = '';
      if (dialogs.length === 0) {
        if (dialogsList) dialogsList.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; padding: 40px 20px; color:#666;">
            <p style="margin:0; text-align:center;">У вас ще немає діалогів.</p>
          </div>`;
        return;
      }

      dialogs.forEach(d => {
        const item = document.createElement('div');
        item.style.padding = '15px 20px';
        item.style.background = 'transparent';
        item.style.cursor = 'pointer';
        item.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
        item.style.transition = 'background 0.2s';
        item.style.display = 'flex';
        item.style.alignItems = 'center';
        item.style.gap = '15px';
        
        item.onmouseover = () => item.style.background = 'rgba(255,123,0,0.05)';
        item.onmouseout = () => item.style.background = 'transparent';

        item.innerHTML = `
          <div style="width: 46px; height: 46px; border-radius: 50%; background: #222228; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #ff7b00; font-size: 1.2rem; flex-shrink: 0; border: 1px solid rgba(255,255,255,0.05);">
            ${d.userName.charAt(0).toUpperCase()}
          </div>
          <div style="flex: 1; overflow: hidden;">
            <div style="font-weight: 600; margin-bottom: 4px; color: #fff; font-size: 1rem;">${d.userName}</div>
            <div style="font-size: 0.9rem; color: #888; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              ${d.isMine ? '<span style="color:#ff7b00">Ви:</span> ' : ''}${d.lastMessage}
            </div>
          </div>
          <div style="color: #444; font-size: 1.4rem;">›</div>
        `;

        item.addEventListener('click', () => {
          if (dialogsModal) dialogsModal.style.display = 'none';
          openChat(d.userId, d.userName);
        });

        if (dialogsList) dialogsList.appendChild(item);
      });
    } catch (err) {
      if (dialogsList) dialogsList.innerHTML = '<div style="color:red; text-align:center; padding:40px 20px;">Помилка завантаження діалогів</div>';
    }
  }
});