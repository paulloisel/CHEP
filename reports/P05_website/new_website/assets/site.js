document.documentElement.classList.add('js');

const navigation = document.querySelector('.primary');
const menu = document.querySelector('.menu-toggle');
const disclosures = [...document.querySelectorAll('.nav-trigger')];

function toggle(control, open) {
  control.setAttribute('aria-expanded', String(open));
  document.getElementById(control.getAttribute('aria-controls')).classList.toggle('open', open);
}

function closeSubmenus(except) {
  disclosures.forEach(control => {
    if (control !== except) toggle(control, false);
  });
}

menu.addEventListener('click', () => {
  closeSubmenus();
  toggle(menu, menu.getAttribute('aria-expanded') === 'false');
});

disclosures.forEach(control => {
  control.addEventListener('click', () => {
    closeSubmenus(control);
    toggle(control, control.getAttribute('aria-expanded') === 'false');
  });
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const active = disclosures.find(control => control.getAttribute('aria-expanded') === 'true');
  if (active) {
    toggle(active, false);
    active.focus();
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    toggle(menu, false);
    menu.focus();
  }
});

document.addEventListener('click', event => {
  if (!event.target.closest('.nav-item')) closeSubmenus();
  if (!event.target.closest('.mast')) toggle(menu, false);
});

document.addEventListener('focusin', event => {
  closeSubmenus(event.target.closest('.nav-item')?.querySelector('.nav-trigger'));
});

navigation.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || link.pathname !== location.pathname || !link.hash) return;
  closeSubmenus();
  toggle(menu, false);
  const target = document.getElementById(link.hash.slice(1));
  if (target) {
    target.tabIndex = -1;
    target.focus();
  }
});

const filters = document.getElementById('people-filters');
if (filters) {
  const search = document.getElementById('search');
  const role = document.getElementById('role');
  const results = document.getElementById('result-count');
  const groups = [...document.querySelectorAll('[data-people-group]')];
  const simplify = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  function filterPeople() {
    const terms = simplify(search.value).split(/\s+/).filter(Boolean);
    let count = 0;
    groups.forEach(group => {
      let visible = 0;
      group.querySelectorAll('.person').forEach(card => {
        const matchesRole = !role.value || card.dataset.roles.split(' ').includes(role.value);
        const description = simplify(card.textContent);
        card.hidden = !(matchesRole && terms.every(term => description.includes(term)));
        if (!card.hidden) visible++;
      });
      group.hidden = visible === 0;
      count += visible;
    });
    results.textContent = count ? count + (count === 1 ? ' person' : ' people') : 'No matches. Try another name, topic or role.';
  }

  filters.hidden = false;
  results.hidden = false;
  filters.addEventListener('submit', event => event.preventDefault());
  search.addEventListener('input', filterPeople);
  role.addEventListener('change', filterPeople);
  filters.addEventListener('reset', event => {
    event.preventDefault();
    search.value = '';
    role.value = '';
    filterPeople();
    search.focus();
  });
  window.addEventListener('pageshow', filterPeople);
  filterPeople();
}

// Dates in the organisers' Paris calendar determine which scheduled session is shown next.
const parisDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit'
}).format(new Date());

const upcoming = [...document.querySelectorAll('[data-next-date]')];
const nextSession = upcoming.find(card => card.dataset.nextDate >= parisDate);
upcoming.forEach(card => { card.hidden = card !== nextSession; });
const emptySchedule = document.querySelector('[data-no-next]');
if (emptySchedule) emptySchedule.hidden = Boolean(nextSession);

document.querySelectorAll('[data-archive-date]').forEach(card => {
  card.hidden = card.dataset.archiveDate >= parisDate;
});
