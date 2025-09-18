
(function(){
  const langToggle = document.getElementById('langToggle');
  const themeToggle = document.getElementById('themeToggle');
  const HTML = document.documentElement;

  const i18n = {
    tagline: { en: "We’re getting married in Aguada!", es: "¡Nos casamos en Aguada!" },
    schedule: { en: "Schedule", es: "Itinerario" },
    travel: { en: "Travel & Lodging", es: "Viaje y Hospedaje" },
    thingsToDo: { en: "Things to Do", es: "Qué Hacer" },
    registry: { en: "Registry", es: "Mesa de Regalos" },
    rsvp: { en: "RSVP", es: "Confirmar" },
    ourStory: { en: "Our Story", es: "Nuestra Historia" },
    storyBody: {
      en: "Our story began in Puerto Rico eight years ago. In Old San Juan, where we shared our first kiss, Rafa proposed. We can’t wait to celebrate this next chapter with you in Aguada.",
      es: "Nuestra historia comenzó en Puerto Rico hace ocho años. En el Viejo San Juan, donde compartimos nuestro primer beso, Rafa propuso matrimonio. No podemos esperar para celebrar este nuevo capítulo con ustedes en Aguada."
    },
    ceremony: { en: "Ceremony", es: "Ceremonia" },
    reception: { en: "Reception", es: "Recepción" },
    attire: { en: "Attire: Semi‑formal, tropical chic", es: "Vestimenta: Semi‑formal, tropical chic" },
    languageNote: { en: "Bilingual ceremony (English/Spanish)", es: "Ceremonia bilingüe (inglés/español)" },
    faq: { en: "FAQ", es: "Preguntas Frecuentes" },
    contact: { en: "Contact", es: "Contacto" },
    pleaseRSVP: { en: "Please RSVP by", es: "Por favor confirma antes de" },
    days: { en: "days", es: "días" },
    hours: { en: "hours", es: "horas" },
    minutes: { en: "minutes", es: "minutos" },
    seconds: { en: "seconds", es: "segundos" },
  };

  let lang = 'en';
  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (i18n[key] && i18n[key][lang]) el.textContent = i18n[key][lang];
    });
    langToggle.textContent = (lang === 'en' ? 'ES' : 'EN');
  }

  langToggle.addEventListener('click', () => { lang = (lang === 'en' ? 'es' : 'en'); applyI18n(); });

  // Theme Toggle
  let dark = false;
  function applyTheme(){ HTML.classList.toggle('dark', dark); }
  themeToggle.addEventListener('click', () => { dark = !dark; applyTheme(); });

  applyI18n(); applyTheme();

  // Countdown
  const target = new Date(window.WEDDING_ISO);
  function tick() {
    const now = new Date();
    const delta = Math.max(0, Math.floor((target - now) / 1000));
    const d = Math.floor(delta / 86400);
    const h = Math.floor((delta % 86400) / 3600);
    const m = Math.floor((delta % 3600) / 60);
    const s = delta % 60;
    document.getElementById('cd-days').textContent = d;
    document.getElementById('cd-hours').textContent = h;
    document.getElementById('cd-minutes').textContent = m;
    document.getElementById('cd-seconds').textContent = s;
  }
  tick(); setInterval(tick, 1000);

  // RSVP deadline = 1 month prior
  const rsvpDeadline = new Date(target); rsvpDeadline.setMonth(rsvpDeadline.getMonth() - 1);
  document.getElementById('rsvp-deadline').textContent = rsvpDeadline.toLocaleDateString(undefined, {year:'numeric', month:'long', day:'numeric'});

  // Copy RSVP
  document.getElementById('copyRSVP').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(window.RSVP_LINK); alert('RSVP link copied!'); } catch(e){ console.error(e); }
  });

  // Build ICS
  function buildICS({title, start, end, description, location}){
    function fmt(dt){ return new Date(dt).toISOString().replace(/[-:]/g,'').split('.')[0] + 'Z'; }
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Natalia&Rafa//Wedding//EN',
      'BEGIN:VEVENT',
      'UID:' + Math.random().toString(36).slice(2) + '@natalia-rafa',
      'DTSTAMP:' + fmt(new Date().toISOString()),
      'DTSTART:' + fmt(start),
      'DTEND:' + fmt(end),
      'SUMMARY:' + title,
      'DESCRIPTION:' + (description || ''),
      'LOCATION:' + (location || ''),
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\\n');
    const blob = new Blob([ics], { type:'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = title.replace(/\\s+/g,'_').toLowerCase() + '.ics'; a.click();
    URL.revokeObjectURL(url);
  }

  document.getElementById('addCeremony').addEventListener('click', () => {
    const start = new Date(window.WEDDING_ISO);
    const end = new Date(start.getTime() + 60*60*1000);
    buildICS({
      title: 'Ceremony — ' + window.VENUE_NAME,
      start, end, description: 'Natalia & Rafa', location: window.VENUE_NAME + ', ' + window.VENUE_ADDR
    });
  });

  document.getElementById('addReception').addEventListener('click', () => {
    const base = new Date(window.WEDDING_ISO).getTime();
    const start = new Date(base + 2*60*60*1000);
    const end = new Date(start.getTime() + 5*60*60*1000);
    buildICS({
      title: 'Reception — ' + window.VENUE_NAME,
      start, end, description: 'Natalia & Rafa', location: window.VENUE_NAME + ', ' + window.VENUE_ADDR
    });
  });
})();
