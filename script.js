const translations = {
  en: {
    settings: 'Campaign settings', forecast: 'Campaign forecast', rates: 'Response rates',
    language: 'Language', currency: 'Currency', start: 'Campaign Start', end: 'Campaign End',
    usd: '$ US Dollar', eur: '€ Euro', bgn: 'лв Bulgarian Lev', gbp: '£ British Pound',
    revenue: 'Total Revenue', order: 'Avg. Order Value', prospects: 'Prospects', leads: 'Leads',
    customers: 'Customers', leadRate: 'Lead Response Rate', prospectRate: 'Prospect Response Rate',
    month: 'Month', months: 'Months', people: 'people', chartTitle: 'Cumulative forecast by month',
    invalidNumbers: 'Enter a non-negative revenue and an order value greater than zero.',
    invalidDates: 'Choose a campaign end date after the start date.',
    invalidRates: 'Response rates must be greater than zero to calculate a forecast.',
    tooLong: 'Choose a campaign of no more than 120 months.',
    tooLarge: 'The forecast is too large to calculate. Enter smaller values.'
  },
  bg: {
    settings: 'Настройки на кампанията', forecast: 'Прогноза за кампанията', rates: 'Процент на отговорите',
    language: 'Език', currency: 'Валута', start: 'Начало на кампанията', end: 'Край на кампанията',
    usd: '$ Щатски долар', eur: '€ Евро', bgn: 'лв Български лев', gbp: '£ Британска лира',
    revenue: 'Общ оборот', order: 'Средна стойност на поръчката', prospects: 'Контакти', leads: 'Потенциални клиенти',
    customers: 'Клиенти', leadRate: 'Процент отговори от потенциални клиенти', prospectRate: 'Процент отговори от контакти',
    month: 'Месец', months: 'Месеци', people: 'души', chartTitle: 'Прогноза по месеци с натрупване',
    invalidNumbers: 'Въведете неотрицателен оборот и стойност на поръчката, по-голяма от нула.',
    invalidDates: 'Изберете край на кампанията след началната дата.',
    invalidRates: 'Процентите на отговорите трябва да са по-големи от нула.',
    tooLong: 'Изберете кампания с продължителност до 120 месеца.',
    tooLarge: 'Прогнозата е твърде голяма за изчисление. Въведете по-малки стойности.'
  },
  es: {
    settings: 'Configuración de la campaña', forecast: 'Previsión de la campaña', rates: 'Tasas de respuesta',
    language: 'Idioma', currency: 'Moneda', start: 'Inicio de la campaña', end: 'Fin de la campaña',
    usd: '$ Dólar estadounidense', eur: '€ Euro', bgn: 'лв Lev búlgaro', gbp: '£ Libra esterlina',
    revenue: 'Ingresos totales', order: 'Valor medio del pedido', prospects: 'Contactos', leads: 'Clientes potenciales',
    customers: 'Clientes', leadRate: 'Tasa de respuesta de clientes potenciales', prospectRate: 'Tasa de respuesta de contactos',
    month: 'Mes', months: 'Meses', people: 'personas', chartTitle: 'Previsión acumulada por mes',
    invalidNumbers: 'Introduce ingresos no negativos y un valor del pedido mayor que cero.',
    invalidDates: 'Elige una fecha de fin posterior a la fecha de inicio.',
    invalidRates: 'Las tasas de respuesta deben ser mayores que cero para calcular una previsión.',
    tooLong: 'Elige una campaña de no más de 120 meses.',
    tooLarge: 'La previsión es demasiado grande para calcularla. Introduce valores menores.'
  }
};

const $ = id => document.getElementById(id);
const elements = ['language', 'currency', 'start', 'end', 'revenue', 'order', 'lead-rate', 'prospect-rate'];
const svgNS = 'http://www.w3.org/2000/svg';
const symbols = { USD: '$', EUR: '€', BGN: 'лв', GBP: '£' };

function svgElement(name, attributes, text) {
  const node = document.createElementNS(svgNS, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

function monthsBetween(start, end) {
  const first = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  if (!Number.isFinite(first.getTime()) || !Number.isFinite(last.getTime()) || last <= first) return 0;
  let months = (last.getUTCFullYear() - first.getUTCFullYear()) * 12 + last.getUTCMonth() - first.getUTCMonth();
  if (last.getUTCDate() > first.getUTCDate()) months++;
  return Math.max(1, months);
}

function drawChart(months, totals, t) {
  const chart = $('chart');
  chart.replaceChildren(svgElement('title', { id: 'chart-title' }, t.chartTitle));
  $('tooltip').hidden = true;
  const x = 25, y = 16, width = 430, height = 312;
  const max = Math.max(1, totals.prospects);
  const roughStep = max / 6;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const scaledStep = roughStep / magnitude;
  const step = (scaledStep < 1.5 ? 1 : scaledStep < 3.5 ? 2 : scaledStep < 7.5 ? 5 : 10) * magnitude;
  for (let value = 0; value <= max; value += step) {
    const position = x + value / max * width;
    chart.append(svgElement('line', { x1: position, x2: position, y1: y, y2: y + height, class: 'chart-grid' }));
    chart.append(svgElement('text', { x: position, y: 344, 'text-anchor': 'middle', class: 'chart-axis' }, `${new Intl.NumberFormat($('language').value === 'es' ? 'es-ES' : undefined).format(value)} ${t.people}`));
  }
  chart.append(svgElement('text', { x: 10, y: 172, transform: 'rotate(-90 10 172)', 'text-anchor': 'middle', class: 'chart-axis' }, t.months));
  const row = height / months;
  for (let index = 0; index < months; index++) {
    const fraction = (index + 1) / months;
    const top = y + row * index;
    const barHeight = Math.max(1, row - Math.min(5, row * .1));
    chart.append(svgElement('line', { x1: x, x2: x + width, y1: top + row / 2, y2: top + row / 2, class: 'chart-grid' }));
    if (months <= 24 || index === 0 || index === months - 1 || (index + 1) % Math.ceil(months / 12) === 0) {
      chart.append(svgElement('text', { x: x - 5, y: top + row / 2 + 3, 'text-anchor': 'end', class: 'chart-axis' }, index + 1));
    }
    const values = {
      prospects: Math.round(totals.prospects * fraction),
      leads: Math.round(totals.leads * fraction),
      customers: Math.round(totals.customers * fraction)
    };
    const group = svgElement('g', { class: 'chart-bar', tabindex: '0', 'aria-label': `${t.month} ${index + 1}: ${t.prospects} ${values.prospects}, ${t.leads} ${values.leads}, ${t.customers} ${values.customers}` });
    for (const [key, color] of [['prospects', '#687484'], ['leads', '#8c98a9'], ['customers', '#bdc6d1']]) {
      group.append(svgElement('rect', { x, y: top + 2, width: Math.max(0, totals[key] * fraction / max * width), height: barHeight, fill: color, class: `bar-${key}` }));
    }
    const show = () => {
      const tooltip = $('tooltip');
      tooltip.replaceChildren();
      for (const line of [`${t.month} #${index + 1}`, `${t.prospects}: ${values.prospects}`, `${t.leads}: ${values.leads}`, `${t.customers}: ${values.customers}`]) {
        const div = document.createElement('div');
        div.textContent = line;
        tooltip.append(div);
      }
      tooltip.hidden = false;
      const point = chart.createSVGPoint();
      point.x = x + width * fraction * .5;
      point.y = top + row / 2;
      const screenPoint = point.matrixTransform(chart.getScreenCTM());
      const bounds = chart.parentElement.getBoundingClientRect();
      tooltip.style.left = `${Math.max(0, Math.min(screenPoint.x - bounds.left, bounds.width - tooltip.offsetWidth))}px`;
      tooltip.style.top = `${Math.max(0, Math.min(screenPoint.y - bounds.top, bounds.height - tooltip.offsetHeight))}px`;
    };
    group.addEventListener('mouseenter', show);
    group.addEventListener('focus', show);
    group.addEventListener('mouseleave', () => { $('tooltip').hidden = true; });
    group.addEventListener('blur', () => { $('tooltip').hidden = true; });
    chart.append(group);
  }
}

function update() {
  const lang = $('language').value;
  const t = translations[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t[node.dataset.i18n]; });
  document.querySelectorAll('[data-i18n-aria]').forEach(node => { node.setAttribute('aria-label', t[node.dataset.i18nAria]); });
  document.querySelectorAll('.currency-symbol').forEach(node => { node.textContent = symbols[$('currency').value]; });

  const revenue = $('revenue').valueAsNumber;
  const order = $('order').valueAsNumber;
  const leadRate = Number($('lead-rate').value);
  const prospectRate = Number($('prospect-rate').value);
  for (const [id, value] of [['lead-rate', leadRate], ['prospect-rate', prospectRate]]) {
    $(id).style.setProperty('--fill', `${value}%`);
    $(`${id}-output`).value = `${value.toFixed(2)}%`;
  }
  const months = monthsBetween($('start').value, $('end').value);
  const customers = revenue / order;
  const leads = customers * 100 / leadRate;
  const prospects = leads * 100 / prospectRate;
  let error = '';
  if (!Number.isFinite(revenue) || revenue < 0 || !Number.isFinite(order) || order <= 0) error = t.invalidNumbers;
  else if (!months) error = t.invalidDates;
  else if (months > 120) error = t.tooLong;
  else if (!leadRate || !prospectRate) error = t.invalidRates;
  else if (![customers, leads, prospects].every(Number.isFinite)) error = t.tooLarge;
  $('error').textContent = error;
  $('chart-message').hidden = !error;
  $('chart-message').textContent = error;
  if (error) {
    $('chart').replaceChildren(svgElement('title', { id: 'chart-title' }, t.chartTitle));
    $('tooltip').hidden = true;
    for (const key of ['prospects', 'leads', 'customers']) {
      $(`${key}-value`).textContent = '—';
      $(`${key}-progress`).style.width = '0%';
    }
    $('leads-percent').textContent = '—';
    $('customers-percent').textContent = '—';
    return;
  }

  const totals = { customers, leads, prospects };
  const format = new Intl.NumberFormat({ en: 'en-US', bg: 'bg-BG', es: 'es-ES' }[lang], { maximumFractionDigits: 0 });
  for (const key of ['prospects', 'leads', 'customers']) {
    $(`${key}-value`).textContent = format.format(Math.round(totals[key]));
    const percentage = key === 'prospects' ? 100 : key === 'leads' ? prospectRate : leadRate * prospectRate / 100;
    $(`${key}-progress`).style.width = `${percentage}%`;
  }
  $('leads-percent').textContent = `${prospectRate}%`;
  $('customers-percent').textContent = `${Number((leadRate * prospectRate / 100).toFixed(2))}%`;
  drawChart(months, totals, t);
}

const languageMenu = $('language-menu');
languageMenu.querySelectorAll('[data-language]').forEach(button => {
  button.addEventListener('click', () => {
    $('language').value = button.dataset.language;
    $('language-selected').replaceChildren(...Array.from(button.childNodes, node => node.cloneNode(true)));
    languageMenu.querySelectorAll('[data-language]').forEach(option => {
      if (option === button) option.setAttribute('aria-current', 'true');
      else option.removeAttribute('aria-current');
    });
    languageMenu.open = false;
    languageMenu.querySelector('summary').focus();
    update();
  });
});
document.addEventListener('click', event => {
  if (!languageMenu.contains(event.target)) languageMenu.open = false;
});
languageMenu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && languageMenu.open) {
    languageMenu.open = false;
    languageMenu.querySelector('summary').focus();
  }
});
elements.forEach(id => $(id).addEventListener('input', update));
update();
