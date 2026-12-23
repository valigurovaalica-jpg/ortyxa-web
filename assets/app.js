let state = {
  user: null,
  is_admin: false,
  settings: {
    site_name: "ORTYXA CLUB",
    version: "1.21.X – 1.21.11",
    ip_primary: "play.ortyxa.eu",
    ip_secondary: "mc.ortyxa.eu",
    discord_url: "https://discord.gg/Kq5s2k7yWF",
    default_lang: "sk",
    auto_translate_sk_cz: true,
    proxy_name: "Velocity Proxy",
    proxy_host: "95.103.61.179",
    proxy_port: 25565,
    proxy_auto_query: true,
    proxy_maintenance: false,
    proxy_maintenance_text: "Údržba server je momentálne nedostupny",
    proxy_manual_status: "Online",
    proxy_manual_players: 0,
    proxy_manual_max: 500,
    hero_badge: "Velocity Network • Verzia 1.21.X – 1.21.11",
    hero_title: "Vitajte na",
    hero_highlight: "Ortyxa Club",
    hero_subtitle: "Moderný Minecraft network postavený na Velocity proxy so servermi Auth, Lobby, CORE a SMP.",
    store_enabled: false,
    store_title: "Obchod & VIP",
    store_subtitle: "Podpor chod siete Ortyxa Club a získaj exkluzívne výhody na SMP a CORE.",
    store_items: [
      { id: 1, name: "VIP", price: "5 €", perks: "Farebný nick, 3x /sethome, špeciálny kit na SMP" },
      { id: 2, name: "VIP+", price: "10 €", perks: "Všetky výhody VIP, /fly v Lobby, 6x /sethome, bonusy na CORE" },
      { id: 3, name: "ORTYXA+", price: "20 €", perks: "Maximálne výhody na celej sieti + exkluzívna rola na Discorde" }
    ],
    footer_text: "© 2026 ORTYXA CLUB (ortyxa.eu) • Velocity Network (Auth / Lobby / CORE / SMP) • 1.21.X – 1.21.11"
  },
  proxy_stats: {
    name: "Velocity Proxy",
    host: "95.103.61.179",
    port: 25565,
    auto_query: true,
    maintenance: false,
    maintenance_text: "Údržba server je momentálne nedostupny",
    status: "Online",
    players: 0,
    max_players: 500
  },
  roles: [],
  servers: [
    { id: "auth", name: "Auth", host: "95.103.61.179", port: 25568, auto_query: true, description: "Zabezpečený prihlasovací a registračný uzol siete Velocity.", status: "Online", players: 0, max_players: 100 },
    { id: "lobby", name: "Lobby", host: "95.103.61.179", port: 25566, auto_query: true, description: "Hlavný rozcestník siete s NPC portálmi a komunitným priestorom.", status: "Online", players: 0, max_players: 200 },
    { id: "core", name: "CORE", host: "95.103.61.179", port: 25567, auto_query: true, description: "Hlavný CORE server siete Ortyxa Club s custom systémami.", status: "Online", players: 0, max_players: 150 },
    { id: "smp", name: "SMP", host: "95.103.61.179", port: 25569, auto_query: true, description: "Survival Multiplayer s ekonomikou, claimami a eventami.", status: "Online", players: 0, max_players: 150 }
  ],
  team: [],
  announcements: []
};

let teamFilter = 'ALL';
let authMode = 'login';
let currentLang = localStorage.getItem('ortyxa_lang') || 'sk';
let userThemeOverride = localStorage.getItem('ortyxa_user_theme') || '';

const SK_TO_CZ_PHRASES = [
  ['Údržba server je momentálne nedostupny', 'Údržba server je momentálně nedostupný'],
  ['Údržba servera je momentálne nedostupná', 'Údržba serveru je momentálně nedostupná'],
  ['Zabezpečený prihlasovací a registračný uzol siete Velocity.', 'Zabezpečený přihlašovací a registrační uzel sítě Velocity.'],
  ['Hlavný rozcestník siete s NPC portálmi a komunitným priestorom.', 'Hlavní rozcestník sítě s NPC portály a komunitním prostorem.'],
  ['Hlavný CORE server siete Ortyxa Club s custom systémami.', 'Hlavní CORE server sítě Ortyxa Club s custom systémy.'],
  ['Survival Multiplayer s ekonomikou, claimami a eventami.', 'Survival Multiplayer s ekonomikou, claimy a eventy.'],
  ['Moderný Minecraft network postavený na Velocity proxy so servermi Auth, Lobby, CORE a SMP.', 'Moderní Minecraft network postavený na Velocity proxy se servery Auth, Lobby, CORE a SMP.'],
  ['Podpor chod siete Ortyxa Club a získaj exkluzívne výhody na SMP a CORE.', 'Podpoř chod sítě Ortyxa Club a získej exkluzivní výhody na SMP a CORE.'],
  ['Zatiaľ nie sú pridaní žiadni členovia Admin Teamu.', 'Zatím nejsou přidáni žádní členové Admin Teamu.'],
  ['Zatiaľ nie sú žiadne oznámenia ani novinky.', 'Zatím nejsou žádná oznámení ani novinky.'],
  ['Správa celej stránky', 'Správa celé stránky'],
  ['Reset do default nastavení', 'Reset do výchozího nastavení'],
  ['Obsah & Obchod ON/OFF', 'Obsah & Obchod ZAP/VYP'],
  ['Role & Používatelia', 'Role & Uživatelé'],
  ['Admin Team & Novinky', 'Admin Team & Novinky'],
  ['Velocity Nastavenia (Údržba • Auto / Manuálne • IP)', 'Velocity Nastavení (Údržba • Auto / Manuálně • IP)'],
  ['Režim Údržby na Velocity', 'Režim Údržby na Velocity'],
  ['Zapnutím nastaví stav údržby a zobrazí hlášku o nedostupnosti servera.', 'Zapnutím nastaví stav údržby a zobrazí hlášku o nedostupnosti serveru.'],
  ['Text pri údržbe', 'Text při údržbě'],
  ['Automatické zisťovanie stavu a hráčov (Auto)', 'Automatické zjišťování stavu a hráčů (Auto)'],
  ['Ak je zapnuté, systém sleduje IP:PORT priamo. Ak vypneš, použijú sa manuálne hodnoty nižšie.', 'Pokud je zapnuto, systém sleduje IP:PORT přímo. Pokud vypneš, použijí se manuální hodnoty níže.'],
  ['Názov Proxy', 'Název Proxy'],
  ['IP adresa Velocity', 'IP adresa Velocity'],
  ['Port Velocity', 'Port Velocity'],
  ['Manuálny stav Proxy', 'Manuální stav Proxy'],
  ['Manuálny počet hráčov', 'Manuální počet hráčů'],
  ['Manuálny max počet hráčov', 'Manuální max počet hráčů'],
  ['Uložiť Velocity nastavenia', 'Uložit Velocity nastavení'],
  ['Sekcia Obchod & VIP (Store)', 'Sekce Obchod & VIP (Store)'],
  ['Zapnutím sa sekcia zobrazí v menu aj na hlavnej stránke.', 'Zapnutím se sekce zobrazí v menu i na hlavní stránce.'],
  ['Názov webu', 'Název webu'],
  ['Verzia siete', 'Verze sítě'],
  ['Hlavná IP', 'Hlavní IP'],
  ['Druhá IP', 'Druhá IP'],
  ['Discord odkaz', 'Discord odkaz'],
  ['Horný badge', 'Horní badge'],
  ['Nadpis (1. riadok)', 'Nadpis (1. řádek)'],
  ['Zvýraznený nadpis', 'Zvýrazněný nadpis'],
  ['Názov obchodu', 'Název obchodu'],
  ['Podnadpis obchodu', 'Podnadpis obchodu'],
  ['Pätička (Footer)', 'Patička (Footer)'],
  ['Položky v Obchode (JSON zoznam)', 'Položky v Obchodě (JSON seznam)'],
  ['Uložiť obsah stránky', 'Uložit obsah stránky'],
  ['Automatický preklad SK ↔ CZ pri prepnutí jazyka', 'Automatický překlad SK ↔ CZ při přepnutí jazyka'],
  ['Keď používateľ prepne medzi SK a CZ, automaticky preloží texty napísané v slovenčine/češtine.', 'Když uživatel přepne mezi SK a CZ, automaticky přeloží texty napsané ve slovenštině/češtině.'],
  ['Predvolený jazyk', 'Výchozí jazyk'],
  ['Slovenčina (SK)', 'Slovenština (SK)'],
  ['Čeština (CZ)', 'Čeština (CZ)'],
  ['Vytvoriť novú rolu', 'Vytvořit novou roli'],
  ['Názov roly (napr. Builder)', 'Název role (např. Builder)'],
  ['Farba roly', 'Barva role'],
  ['Prístup do Admin Panelu', 'Přístup do Admin Panelu'],
  ['Pridať rolu', 'Přidat roli'],
  ['Existujúce role', 'Existující role'],
  ['Registrovaní používatelia & priradenie rolí', 'Registrovaní uživatelé & přiřazení rolí'],
  ['Pridať člena AT', 'Přidat člena AT'],
  ['Pridať do AT', 'Přidat do AT'],
  ['Pridať oznámenie', 'Přidat oznámení'],
  ['Nadpis oznámenia', 'Nadpis oznámenia'],
  ['Text oznámenia...', 'Text oznámení...'],
  ['Meno alebo Email', 'Jméno nebo Email'],
  ['Vytvoriť účet', 'Vytvořit účet']
];

const SK_TO_CZ_WORDS = [
  ['vitajte na', 'vítejte na'],
  ['verzia', 'verze'],
  ['kopírovať', 'kopírovat'],
  ['alternatívna', 'alternativní'],
  ['servery', 'servery'],
  ['oznámenia a novinky', 'oznámení a novinky'],
  ['obchod & vip', 'obchod & vip'],
  ['všetci', 'všichni'],
  ['vedenie', 'vedení'],
  ['moderátori', 'moderátoři'],
  ['hráčov', 'hráčů'],
  ['hráči', 'hráči'],
  ['údržba', 'údržba'],
  ['nedostupný', 'nedostupný'],
  ['nedostupny', 'nedostupný'],
  ['momentálne', 'momentálně'],
  ['prístup', 'přístup'],
  ['používateľ', 'uživatel'],
  ['používatelia', 'uživatelé'],
  ['členovia', 'členové'],
  ['člena', 'člena'],
  ['zatiaľ', 'zatím'],
  ['žiadni', 'žádní'],
  ['žiadne', 'žádné'],
  ['pridaní', 'přidáni'],
  ['pridať', 'přidat'],
  ['odstrániť', 'odstranit'],
  ['zmazať', 'smazat'],
  ['prihlásiť', 'přihlásit'],
  ['prihlásenie', 'přihlášení'],
  ['registrácia', 'registrace'],
  ['odhlásiť', 'odhlásit'],
  ['nastavenia', 'nastavení'],
  ['jazyk', 'jazyk'],
  ['jazyky', 'jazyky'],
  ['siete', 'sítě'],
  ['sieť', 'síť'],
  ['výhody', 'výhody'],
  ['rola', 'role'],
  ['roly', 'role'],
  ['nová', 'nová'],
  ['novú', 'novou'],
  ['nové', 'nové'],
  ['popis', 'popis'],
  ['krátky', 'krátký'],
  ['predvolený', 'výchozí'],
  ['predvolená', 'výchozí'],
  ['stav', 'stav'],
  ['režim', 'režim'],
  ['automaticky', 'automaticky'],
  ['manuálne', 'manuálně'],
  ['uložiť', 'uložit'],
  ['uložené', 'uloženo'],
  ['publikovať', 'publikovat'],
  ['zelená', 'zelená'],
  ['modrá', 'modrá'],
  ['červená', 'červená'],
  ['biela', 'bílá'],
  ['podnadpis', 'podnadpis'],
  ['hodnoty', 'hodnoty'],
  ['nižšie', 'níže'],
  ['hlášku', 'hlášku'],
  ['oznámenie', 'oznámení']
];

const CZ_TO_SK_WORDS = SK_TO_CZ_WORDS.map(([sk, cz]) => [cz, sk]);

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchCase(source, target) {
  if (source === source.toUpperCase()) return target.toUpperCase();
  if (source[0] === source[0].toUpperCase()) return target.charAt(0).toUpperCase() + target.slice(1);
  return target;
}

function autoTranslate(text, targetLang) {
  if (!text) return '';
  if (state.settings && state.settings.auto_translate_sk_cz === false) {
    return String(text);
  }
  let out = String(text);
  if (targetLang === 'cz') {
    for (const [sk, cz] of SK_TO_CZ_PHRASES) {
      out = out.split(sk).join(cz);
    }
    for (const [sk, cz] of SK_TO_CZ_WORDS) {
      const re = new RegExp(`\\b${escapeRegExp(sk)}\\b`, 'gi');
      out = out.replace(re, match => matchCase(match, cz));
    }
  } else {
    for (const [sk, cz] of SK_TO_CZ_PHRASES) {
      out = out.split(cz).join(sk);
    }
    for (const [cz, sk] of CZ_TO_SK_WORDS) {
      const re = new RegExp(`\\b${escapeRegExp(cz)}\\b`, 'gi');
      out = out.replace(re, match => matchCase(match, sk));
    }
  }
  return out;
}

function setLanguage(lang) {
  currentLang = lang === 'cz' ? 'cz' : 'sk';
  localStorage.setItem('ortyxa_lang', currentLang);
  renderAll();
}

function applyUserTheme() {
  const effectiveTheme = userThemeOverride === 'light' ? 'light' : 'dark';
  const body = document.body;
  body.classList.remove('user-light', 'user-dark');
  body.classList.add(effectiveTheme === 'light' ? 'user-light' : 'user-dark');

  const iconEl = document.getElementById('themeIcon');
  if (iconEl) {
    iconEl.textContent = effectiveTheme === 'light' ? '🌙' : '☀️';
  }
}

function toggleUserTheme() {
  const effectiveTheme = userThemeOverride === 'light' ? 'light' : 'dark';
  userThemeOverride = effectiveTheme === 'light' ? 'dark' : 'light';
  localStorage.setItem('ortyxa_user_theme', userThemeOverride);
  applyUserTheme();
}

async function api(action, body = null) {
  const opts = body
    ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
    : { method: 'GET' };
  const res = await fetch(`api.php?action=${encodeURIComponent(action)}`, opts);
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    return { ok: false, error: 'Chyba odpovede servera (PHP).' };
  }
}

async function loadState() {
  try {
    const data = await api('state');
    if (data && data.ok) {
      state = Object.assign({}, state, data);
      applyUserTheme();
      renderAll();
      if (state.is_admin) {
        fillSiteForm();
        fillProxyForm();
        renderRolesAdmin();
        renderServersEditor();
        loadUsers();
      }
      return;
    }
  } catch (err) {
    // Fallback when opened without PHP backend
  }
  applyUserTheme();
  renderAll();
}

function roleColor(name) {
  const r = (state.roles || []).find(x => x.name.toLowerCase() === String(name || '').toLowerCase());
  return r ? r.color : 'var(--text)';
}

function statusClass(st) {
  const s = String(st || '').toLowerCase();
  if (s.includes('off') || s.includes('údrž') || s.includes('údržba') || s.includes('udrz')) return 'status-offline';
  return 'status-online';
}

function renderAll() {
  const s = state.settings || {};
  const t = (str) => autoTranslate(str, currentLang);

  document.getElementById('langSkBtn').classList.toggle('active', currentLang === 'sk');
  document.getElementById('langCzBtn').classList.toggle('active', currentLang === 'cz');

  document.getElementById('navSiteName').textContent = s.site_name || 'ORTYXA CLUB';
  document.getElementById('navVersion').textContent = s.version || '1.21.X – 1.21.11';
  document.getElementById('navServers').textContent = t('Proxy & Servery');
  document.getElementById('navTeam').textContent = t('Admin Team');
  document.getElementById('storeNavLink').textContent = t(s.store_title || 'Obchod');
  document.getElementById('navNews').textContent = t('Novinky');
  document.getElementById('adminNavLink').textContent = t('Admin Panel');

  document.getElementById('heroBadge').textContent = t(s.hero_badge || '');
  document.getElementById('heroTitle').textContent = t(s.hero_title || 'Vitajte na');
  document.getElementById('heroHighlight').textContent = s.hero_highlight || 'Ortyxa Club';
  document.getElementById('heroSubtitle').textContent = t(s.hero_subtitle || '');

  const ip1 = s.ip_primary || 'play.ortyxa.eu';
  const ip2 = s.ip_secondary || 'mc.ortyxa.eu';
  document.getElementById('ipPrimaryBtn').textContent = `${t('Kopírovať')} IP: ${ip1}`;
  document.getElementById('ipSecondaryBtn').textContent = `${t('Alternatívna')} IP: ${ip2}`;
  document.getElementById('discordBtn').href = s.discord_url || 'https://discord.gg/Kq5s2k7yWF';
  document.getElementById('footerText').textContent = t(s.footer_text || '');

  document.getElementById('serversSectionTitle').textContent = t('Proxy & Servery');
  document.getElementById('teamSectionTitle').textContent = t('Admin Team (AT)');
  document.getElementById('fltAll').textContent = t('Všetci');
  document.getElementById('fltLead').textContent = t('Vedenie');
  document.getElementById('fltDev').textContent = t('Developeri');
  document.getElementById('fltMod').textContent = t('Moderátori');
  document.getElementById('fltHelp').textContent = t('Helperi');
  document.getElementById('newsSectionTitle').textContent = t('Oznámenia a Novinky');

  const storeOn = !!s.store_enabled;
  document.getElementById('store').classList.toggle('hidden', !storeOn);
  document.getElementById('storeNavLink').classList.toggle('hidden', !storeOn);
  document.getElementById('storeTitle').textContent = t(s.store_title || 'Obchod & VIP');
  document.getElementById('storeSubtitle').textContent = t(s.store_subtitle || '');
  document.getElementById('storeGrid').innerHTML = (s.store_items || []).map(i => `
    <div class="card">
      <div class="badge">${i.price}</div>
      <div class="card-title">${t(i.name)}</div>
      <p class="muted">${t(i.perks)}</p>
    </div>
  `).join('');

  // Admin panel labels translation
  const labelMap = {
    resetAllBtn: 'Reset do default nastavení',
    tabBtnServers: 'Velocity & Servery',
    tabBtnSite: 'Obsah & Obchod ON/OFF',
    tabBtnRoles: 'Role & Používatelia',
    tabBtnTeam: 'Admin Team & Novinky',
    proxyAdminTitle: 'Velocity Nastavenia (Údržba • Auto / Manuálne • IP)',
    lblProxyMaintTitle: 'Režim Údržby na Velocity',
    lblProxyMaintDesc: 'Zapnutím nastaví stav údržby a zobrazí hlášku o nedostupnosti servera.',
    lblProxyMaintText: 'Text pri údržbe',
    lblProxyAutoTitle: 'Automatické zisťovanie stavu a hráčov (Auto)',
    lblProxyAutoDesc: 'Ak je zapnuté, systém sleduje IP:PORT priamo. Ak vypneš, použijú sa manuálne hodnoty nižšie.',
    lblProxyName: 'Názov Proxy',
    lblProxyHost: 'IP adresa Velocity',
    lblProxyPort: 'Port Velocity',
    lblProxyManualStatus: 'Manuálny stav Proxy',
    lblProxyManualPlayers: 'Manuálny počet hráčov',
    lblProxyManualMax: 'Manuálny max počet hráčov',
    saveProxyBtn: 'Uložiť Velocity nastavenia',
    lblStoreToggleTitle: 'Sekcia Obchod & VIP (Store)',
    lblStoreToggleDesc: 'Zapnutím sa sekcia zobrazí v menu aj na hlavnej stránke.',
    lblSetSiteName: 'Názov webu',
    lblSetVersion: 'Verzia siete',
    lblSetIp1: 'Hlavná IP',
    lblSetIp2: 'Druhá IP',
    lblSetDiscord: 'Discord odkaz',
    lblSetHeroBadge: 'Horný badge',
    lblSetHeroTitle: 'Nadpis (1. riadok)',
    lblSetHeroHighlight: 'Zvýraznený nadpis',
    lblSetHeroSubtitle: 'Podnadpis',
    lblSetStoreTitle: 'Názov obchodu',
    lblSetStoreSubtitle: 'Podnadpis obchodu',
    lblSetFooter: 'Pätička (Footer)',
    lblSetStoreItems: 'Položky v Obchode (JSON zoznam)',
    saveSiteBtn: 'Uložiť obsah stránky',
    lblAutoTranslateTitle: 'Automatický preklad SK ↔ CZ pri prepnutí jazyka',
    lblAutoTranslateDesc: 'Keď používateľ prepne medzi SK a CZ, automaticky preloží texty napísané v slovenčine/češtine.',
    lblDefaultLang: 'Predvolený jazyk',
    lblCreateRoleTitle: 'Vytvoriť novú rolu',
    lblRoleColor: 'Farba roly',
    lblRoleAdminAccess: 'Prístup do Admin Panelu',
    addRoleBtn: 'Pridať rolu',
    lblExistingRolesTitle: 'Existujúce role',
    lblUsersRolesTitle: 'Registrovaní používatelia & priradenie rolí',
    lblAddTeamTitle: 'Pridať člena AT',
    addTeamBtn: 'Pridať do AT',
    lblAddAnnTitle: 'Pridať oznámenie',
    addAnnBtn: 'Publikovať'
  };
  for (const [id, skText] of Object.entries(labelMap)) {
    const el = document.getElementById(id);
    if (el) el.textContent = t(skText);
  }

  renderAuth();
  renderProxy();
  renderServers();
  renderTeam();
  renderNews();

  document.getElementById('admin').classList.toggle('hidden', !state.is_admin);
  document.getElementById('adminNavLink').classList.toggle('hidden', !state.is_admin);

  const atRoleSel = document.getElementById('atRole');
  if (atRoleSel) {
    atRoleSel.innerHTML = (state.roles || []).length
      ? state.roles.map(r => `<option value="${r.name}">${r.name}</option>`).join('')
      : `<option value="">${t('Žiadna rola')}</option>`;
  }
}

function renderAuth() {
  const t = (str) => autoTranslate(str, currentLang);
  const el = document.getElementById('authArea');
  if (state.user) {
    const isHiddenAdmin = !!state.user.hidden_account || String(state.user.username || '').toLowerCase() === 'admin';
    const label = isHiddenAdmin
      ? `${state.user.username}`
      : `${state.user.username}${state.user.role ? ' • ' + t(state.user.role) : ''}`;
    const col = isHiddenAdmin ? 'var(--blue)' : roleColor(state.user.role);
    el.innerHTML = `<span class="badge" style="border-color:${col}; margin:0;">${label}</span>
      <button type="button" class="btn btn-outline" onclick="logout()">${t('Odhlásiť')}</button>`;
  } else {
    el.innerHTML = `<button type="button" class="btn btn-outline" onclick="openAuth('login')">${t('Prihlásiť')}</button>
      <button type="button" class="btn btn-green" onclick="openAuth('register')">${t('Registrácia')}</button>`;
  }
}

function renderProxy() {
  const t = (str) => autoTranslate(str, currentLang);
  const p = state.proxy_stats || {};
  const isMaint = !!p.maintenance;
  const banner = document.getElementById('proxyBanner');
  banner.classList.toggle('is-maint', isMaint);

  const breakdown = (state.servers || []).map(s => `${s.name} (:${s.port}): <strong>${s.players}/${s.max_players}</strong>`).join(' • ');
  const modeLabel = isMaint
    ? `${t('Režim')}: ${t('Údržba')}`
    : (p.auto_query ? `${t('Režim')}: ${t('Automaticky')} (IP:PORT)` : `${t('Režim')}: ${t('Manuálne')}`);

  banner.innerHTML = `
    <div>
      <div class="badge" style="margin-bottom:6px;">${p.host || '95.103.61.179'}:${p.port || 25565} • ${modeLabel}</div>
      <div class="card-title" style="font-size:1.35rem;">${p.name || 'Velocity Proxy'}</div>
      ${isMaint
        ? `<div class="maint-alert">● ${t(p.maintenance_text || 'Údržba server je momentálne nedostupny')}</div>`
        : `<div class="muted">${t('Hráči')}: ${breakdown || ''}</div>`
      }
    </div>
    <div class="proxy-metrics">
      <div>
        <div class="muted">${t('Stav')}</div>
        <div class="${statusClass(p.status)}" style="font-size:14px;">● ${t(p.status || 'Online')}</div>
      </div>
      <div>
        <div class="muted">${t('Hráči')}</div>
        <div class="proxy-big">${p.players ?? 0} / ${p.max_players ?? 500}</div>
      </div>
    </div>
  `;
}

function renderServers() {
  const t = (str) => autoTranslate(str, currentLang);
  const maintOn = !!(state.proxy_stats && state.proxy_stats.maintenance);
  const maintText = (state.proxy_stats && state.proxy_stats.maintenance_text) || 'Údržba server je momentálne nedostupny';

  document.getElementById('serversGrid').innerHTML = (state.servers || []).map(s => `
    <div class="card">
      <div class="badge">${s.name} • :${s.port || ''}</div>
      <div class="card-title">${s.name}</div>
      <p class="muted" style="margin-bottom:10px;">${t(s.description)}</p>
      ${maintOn
        ? `<div class="status-maint">● ${t(maintText)}</div>`
        : `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="${statusClass(s.status)}">● ${t(s.status)}</span>
            <span class="badge" style="margin:0;">${s.players} / ${s.max_players} ${t('hráčov')}</span>
          </div>`
      }
    </div>
  `).join('');
}

function filterTeam(cat, btn) {
  teamFilter = cat;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTeam();
}

function renderTeam() {
  const t = (str) => autoTranslate(str, currentLang);
  const wrap = document.getElementById('teamGrid');
  const list = teamFilter === 'ALL' ? (state.team || []) : (state.team || []).filter(m => m.category === teamFilter);
  if (!list.length) {
    wrap.innerHTML = `<div class="card"><p class="muted">${t('Zatiaľ nie sú pridaní žiadni členovia Admin Teamu.')}</p></div>`;
    return;
  }
  wrap.innerHTML = list.map(m => {
    const col = roleColor(m.role);
    return `
      <div class="card">
        <div class="at-head">
          <img class="at-avatar" src="https://mc-heads.net/avatar/${encodeURIComponent(m.username)}/64" alt="${m.username}" onerror="this.style.opacity='0.3'" />
          <div>
            <div class="card-title">${m.username}</div>
            <div class="badge" style="border-color:${col};">${t(m.role || 'Člen AT')} • ${m.server}</div>
          </div>
        </div>
        <p class="muted">${t(m.bio || '')}</p>
        <div style="margin-top:10px; display:flex; justify-content:space-between; align-items:center;">
          <span class="${statusClass(m.status)}">${m.status}</span>
          ${state.is_admin ? `<button type="button" class="btn btn-danger" onclick="deleteTeam(${m.id})">${t('Odstrániť')}</button>` : ''}
        </div>
      </div>`;
  }).join('');
}

function renderNews() {
  const t = (str) => autoTranslate(str, currentLang);
  const wrap = document.getElementById('newsList');
  if (!state.announcements || !state.announcements.length) {
    wrap.innerHTML = `<div class="card"><p class="muted">${t('Zatiaľ nie sú žiadne oznámenia ani novinky.')}</p></div>`;
    return;
  }
  wrap.innerHTML = state.announcements.map(a => `
    <div class="card">
      <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;">
        <span class="badge">${a.server} • ${a.date}</span>
        ${state.is_admin ? `<button type="button" class="btn btn-danger" onclick="deleteAnnouncement(${a.id})">${t('Zmazať')}</button>` : ''}
      </div>
      <div class="card-title">${t(a.title)}</div>
      <p class="muted">${t(a.content)}</p>
    </div>
  `).join('');
}

function switchTab(id, btn) {
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function fillSiteForm() {
  const s = state.settings;
  document.getElementById('setStoreEnabled').checked = !!s.store_enabled;
  document.getElementById('setSiteName').value = s.site_name || '';
  document.getElementById('setVersion').value = s.version || '';
  document.getElementById('setIp1').value = s.ip_primary || '';
  document.getElementById('setIp2').value = s.ip_secondary || '';
  document.getElementById('setDiscord').value = s.discord_url || '';
  document.getElementById('setHeroBadge').value = s.hero_badge || '';
  document.getElementById('setHeroTitle').value = s.hero_title || '';
  document.getElementById('setHeroHighlight').value = s.hero_highlight || '';
  document.getElementById('setHeroSubtitle').value = s.hero_subtitle || '';
  document.getElementById('setStoreTitle').value = s.store_title || '';
  document.getElementById('setStoreSubtitle').value = s.store_subtitle || '';
  document.getElementById('setFooter').value = s.footer_text || '';
  document.getElementById('setStoreItems').value = JSON.stringify(s.store_items || [], null, 2);
}

async function saveSiteContent(e) {
  e.preventDefault();
  let parsedItems = state.settings.store_items || [];
  try {
    parsedItems = JSON.parse(document.getElementById('setStoreItems').value);
  } catch (err) {
    alert('Neplatný JSON formát v položkách obchodu.');
    return;
  }
  const res = await api('admin_save_settings', {
    store_enabled: document.getElementById('setStoreEnabled').checked,
    site_name: document.getElementById('setSiteName').value,
    version: document.getElementById('setVersion').value,
    ip_primary: document.getElementById('setIp1').value,
    ip_secondary: document.getElementById('setIp2').value,
    discord_url: document.getElementById('setDiscord').value,
    hero_badge: document.getElementById('setHeroBadge').value,
    hero_title: document.getElementById('setHeroTitle').value,
    hero_highlight: document.getElementById('setHeroHighlight').value,
    hero_subtitle: document.getElementById('setHeroSubtitle').value,
    store_title: document.getElementById('setStoreTitle').value,
    store_subtitle: document.getElementById('setStoreSubtitle').value,
    footer_text: document.getElementById('setFooter').value,
    store_items: parsedItems
  });
  if (res.ok) {
    document.getElementById('siteMsg').textContent = 'Uložené!';
    await loadState();
    setTimeout(() => document.getElementById('siteMsg').textContent = '', 3000);
  }
}


async function resetDefaults() {
  if (!confirm('Naozaj chceš vrátiť všetky nastavenia, servery, role, AT a novinky do default stavu?')) return;
  const res = await api('admin_reset_defaults', {});
  if (res.ok) {
    userThemeOverride = '';
    localStorage.removeItem('ortyxa_user_theme');
    currentLang = 'sk';
    localStorage.setItem('ortyxa_lang', 'sk');
    await loadState();
  }
}

function fillProxyForm() {
  const s = state.settings;
  document.getElementById('proxyMaintInput').checked = !!s.proxy_maintenance;
  document.getElementById('proxyMaintTextInput').value = s.proxy_maintenance_text || 'Údržba server je momentálne nedostupny';
  document.getElementById('proxyAutoInput').checked = s.proxy_auto_query !== false;
  document.getElementById('proxyNameInput').value = s.proxy_name || 'Velocity Proxy';
  document.getElementById('proxyHostInput').value = s.proxy_host || '95.103.61.179';
  document.getElementById('proxyPortInput').value = s.proxy_port ?? 25565;
  document.getElementById('proxyManualStatusInput').value = s.proxy_manual_status || 'Online';
  document.getElementById('proxyManualPlayersInput').value = s.proxy_manual_players ?? 0;
  document.getElementById('proxyManualMaxInput').value = s.proxy_manual_max ?? 500;
}

async function saveProxySettings() {
  const res = await api('admin_save_settings', {
    proxy_maintenance: document.getElementById('proxyMaintInput').checked,
    proxy_maintenance_text: document.getElementById('proxyMaintTextInput').value,
    proxy_auto_query: document.getElementById('proxyAutoInput').checked,
    proxy_name: document.getElementById('proxyNameInput').value,
    proxy_host: document.getElementById('proxyHostInput').value,
    proxy_port: parseInt(document.getElementById('proxyPortInput').value, 10) || 25565,
    proxy_manual_status: document.getElementById('proxyManualStatusInput').value,
    proxy_manual_players: parseInt(document.getElementById('proxyManualPlayersInput').value, 10) || 0,
    proxy_manual_max: parseInt(document.getElementById('proxyManualMaxInput').value, 10) || 500
  });
  if (res.ok) {
    document.getElementById('proxyMsg').textContent = 'Velocity nastavenia uložené!';
    await loadState();
    setTimeout(() => document.getElementById('proxyMsg').textContent = '', 3000);
  }
}

function renderRolesAdmin() {
  const wrap = document.getElementById('rolesListWrap');
  if (!state.roles.length) {
    wrap.innerHTML = `<p class="muted">Na začiatku nie sú vytvorené žiadne role.</p>`;
    return;
  }
  wrap.innerHTML = state.roles.map(r => `
    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding-bottom:8px;">
      <span><strong style="color:${r.color};">${r.name}</strong> ${r.is_admin ? '<span class="badge" style="margin:0 0 0 6px;">Admin</span>' : ''}</span>
      <button type="button" class="btn btn-danger" onclick="deleteRole(${r.id})">Zmazať</button>
    </div>
  `).join('');
}

async function addRole(e) {
  e.preventDefault();
  const res = await api('admin_add_role', {
    name: document.getElementById('newRoleName').value,
    color: document.getElementById('newRoleColor').value,
    is_admin: document.getElementById('newRoleAdmin').checked
  });
  if (res.ok) { e.target.reset(); await loadState(); }
  else alert(res.error);
}

async function deleteRole(id) {
  await api('admin_delete_role', { id });
  await loadState();
}

function renderServersEditor() {
  const t = (str) => autoTranslate(str, currentLang);
  document.getElementById('serversEditWrap').innerHTML = (state.servers || []).map(s => `
    <div class="card">
      <div class="card-title">${s.name}</div>
      <div class="form-stack">
        <label class="muted">${t('Názov servera')} <input id="sv-name-${s.id}" value="${s.name}" /></label>
        <div class="grid grid-2" style="gap:10px;">
          <label class="muted">IP adresa <input id="sv-host-${s.id}" value="${s.host || '95.103.61.179'}" /></label>
          <label class="muted">Port <input id="sv-port-${s.id}" type="number" min="1" value="${s.port || 25565}" /></label>
        </div>
        <label style="display:flex; gap:8px; align-items:center; font-size:12px; color:var(--muted);">
          <input id="sv-auto-${s.id}" type="checkbox" style="width:auto;" ${s.auto_query !== false ? 'checked' : ''} /> ${t('Automaticky sledovať (Auto)')}
        </label>
        <label class="muted">${t('Manuálny stav')}
          <select id="sv-status-${s.id}">
            <option ${s.status==='Online'?'selected':''}>Online</option>
            <option ${s.status==='Offline'?'selected':''}>Offline</option>
          </select>
        </label>
        <div class="grid grid-2" style="gap:10px;">
          <label class="muted">${t('Manuálne hráči')} <input id="sv-players-${s.id}" type="number" min="0" value="${s.players}" /></label>
          <label class="muted">${t('Manuálne max sloty')} <input id="sv-max-${s.id}" type="number" min="1" value="${s.max_players}" /></label>
        </div>
        <label class="muted">${t('Popis')} <textarea id="sv-desc-${s.id}" rows="2">${s.description}</textarea></label>
        <button type="button" class="btn btn-green" onclick="saveServer('${s.id}')">${t('Uložiť')} ${s.name}</button>
      </div>
    </div>
  `).join('');
}

async function saveServer(id) {
  await api('admin_save_servers', {
    id,
    name: document.getElementById(`sv-name-${id}`).value,
    host: document.getElementById(`sv-host-${id}`).value,
    port: parseInt(document.getElementById(`sv-port-${id}`).value, 10) || 25565,
    auto_query: document.getElementById(`sv-auto-${id}`).checked,
    status: document.getElementById(`sv-status-${id}`).value,
    players: parseInt(document.getElementById(`sv-players-${id}`).value, 10) || 0,
    max_players: parseInt(document.getElementById(`sv-max-${id}`).value, 10) || 100,
    description: document.getElementById(`sv-desc-${id}`).value
  });
  await loadState();
}

async function loadUsers() {
  const res = await api('admin_users');
  if (!res.ok) return;
  const t = (str) => autoTranslate(str, currentLang);
  const wrap = document.getElementById('usersTableWrap');
  if (!res.users.length) {
    wrap.innerHTML = `<p class="muted" style="margin-top:10px;">${t('Zatiaľ nie sú zaregistrovaní žiadni používatelia.')}</p>`;
    return;
  }
  wrap.innerHTML = `<table>
    <thead><tr><th>ID</th><th>${t('Meno')}</th><th>Email</th><th>${t('Rola')}</th><th>Server</th><th>${t('Akcia')}</th></tr></thead>
    <tbody>
      ${res.users.map(u => `
        <tr>
          <td>${u.id}</td>
          <td>${u.username}</td>
          <td>${u.email}</td>
          <td>
            <select id="role-${u.id}">
              <option value="">— ${t('Bez roly')} —</option>
              ${state.roles.map(r => `<option value="${r.name}" ${u.role===r.name?'selected':''}>${r.name}</option>`).join('')}
            </select>
          </td>
          <td>
            <select id="srv-${u.id}">
              <option value="">—</option>
              ${['ALL','Auth','Lobby','CORE','SMP'].map(s => `<option ${u.server===s?'selected':''}>${s}</option>`).join('')}
            </select>
          </td>
          <td><button type="button" class="btn btn-green" onclick="saveRole(${u.id})">${t('Uložiť')}</button></td>
        </tr>
      `).join('')}
    </tbody>
  </table>`;
}

async function saveRole(id) {
  await api('admin_update_role', {
    id,
    role: document.getElementById(`role-${id}`).value,
    server: document.getElementById(`srv-${id}`).value
  });
  await loadState();
}

function openAuth(mode) {
  const t = (str) => autoTranslate(str, currentLang);
  authMode = mode;
  document.getElementById('authModal').classList.remove('hidden');
  document.getElementById('authTitle').textContent = mode === 'login' ? t('Prihlásenie') : t('Registrácia');
  document.getElementById('authSubmit').textContent = mode === 'login' ? t('Prihlásiť') : t('Vytvoriť účet');
  document.getElementById('authLogin').placeholder = t('Meno alebo Email');
  document.getElementById('authPass').placeholder = t('Heslo');
  document.getElementById('authEmail').classList.toggle('hidden', mode === 'login');
  document.getElementById('authEmail').required = mode === 'register';
  document.getElementById('authError').textContent = '';
}

function closeAuth() {
  document.getElementById('authModal').classList.add('hidden');
}

document.getElementById('authForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const login = document.getElementById('authLogin').value.trim();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPass').value;
  const errEl = document.getElementById('authError');
  errEl.textContent = '';

  const res = authMode === 'login'
    ? await api('login', { login, password })
    : await api('register', { username: login, email, password });

  if (!res.ok) {
    errEl.textContent = res.error || 'Chyba prihlásenia alebo registrácie.';
    return;
  }
  e.target.reset();
  closeAuth();
  await loadState();
});

async function logout() {
  await api('logout', {});
  state.user = null;
  state.is_admin = false;
  await loadState();
}

async function addAnnouncement(e) {
  e.preventDefault();
  const res = await api('admin_add_announcement', {
    title: document.getElementById('annTitle').value,
    server: document.getElementById('annServer').value,
    content: document.getElementById('annContent').value
  });
  if (res.ok) { e.target.reset(); await loadState(); }
}

async function deleteAnnouncement(id) {
  await api('admin_delete_announcement', { id });
  await loadState();
}

async function addTeamMember(e) {
  e.preventDefault();
  const res = await api('admin_add_team', {
    username: document.getElementById('atNick').value,
    role: document.getElementById('atRole').value,
    category: document.getElementById('atCat').value,
    server: document.getElementById('atServer').value,
    status: 'Online',
    bio: document.getElementById('atBio').value
  });
  if (res.ok) { e.target.reset(); await loadState(); }
}

async function deleteTeam(id) {
  await api('admin_delete_team', { id });
  await loadState();
}

function copyIP(which) {
  const ip = which === 'secondary' ? state.settings.ip_secondary : state.settings.ip_primary;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(ip || 'play.ortyxa.eu');
  }
  alert(`IP skopírovaná: ${ip || 'play.ortyxa.eu'}`);
}

loadState();
setInterval(loadState, 15000);
