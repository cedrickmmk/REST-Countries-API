const detailContainer = document.getElementById('country-detail');
const detailStatus = document.getElementById('detail-status');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const themeText = document.getElementById('theme-text');

const API_BASE = 'https://restcountries.com' + '/v3.1';

// --- Theme Switcher ---
function initTheme() {
const savedTheme = localStorage.getItem('theme') || 'light';
if (savedTheme === 'dark') {
document.documentElement.classList.add('dark');
themeIcon.textContent = '☀️';
themeText.textContent = 'Light Mode';
} else {
document.documentElement.classList.remove('dark');
themeIcon.textContent = '🌙';
themeText.textContent = 'Dark Mode';
}
}

themeToggle.addEventListener('click', () => {
const isDark = document.documentElement.classList.toggle('dark');
localStorage.setItem('theme', isDark ? 'dark' : 'light');
themeIcon.textContent = isDark ? '☀️' : '🌙';
themeText.textContent = isDark ? 'Light Mode' : 'Dark Mode';
});

// --- Fetch Specific Country (Live API with data.json fallback) ---
async function fetchCountryDetail() {
const params = new URLSearchParams(window.location.search);
const code = params.get('code');

if (!code) {
detailStatus.textContent = 'No country specified.';
return;
}

try {
const response = await fetch(`${API_BASE}/alpha/${code}`);
if (!response.ok) throw new Error('API unavailable');

const [country] = await response.json();
let borderCountries = [];

if (country.borders && country.borders.length > 0) {
const borderRes = await fetch(`${API_BASE}/alpha?codes=${country.borders.join(',')}&fields=name,cca3`);
if (borderRes.ok) {
borderCountries = await borderRes.json();
}
}

renderCountryDetail(country, borderCountries);
} catch (apiError) {
console.warn('Live API blocked/unavailable, loading from data.json...', apiError);
try {
const localRes = await fetch('./data.json');
if (!localRes.ok) throw new Error('Local data.json not found');
const localData = await localRes.json();

const match = localData.find(c => c.alpha3Code === code);
if (!match) throw new Error('Country not found');

// Normalize local data.json item to match v3.1 structure
const normalizedCountry = {
name: {
common: match.name,
nativeName: { default: { common: match.nativeName || match.name } }
},
flags: { svg: match.flags.svg },
population: match.population,
region: match.region,
subregion: match.subregion,
capital: match.capital ? [match.capital] : ['N/A'],
tld: match.topLevelDomain || ['N/A'],
currencies: match.currencies || [],
languages: match.languages ? match.languages.map(l => l.name) : []
};

const borderCountries = (match.borders || [])
.map(borderCode => localData.find(c => c.alpha3Code === borderCode))
.filter(Boolean)
.map(b => ({ name: { common: b.name }, cca3: b.alpha3Code }));

renderCountryDetail(normalizedCountry, borderCountries);
} catch (localError) {
detailStatus.textContent = `Error: ${localError.message}`;
}
}
}

// --- Render Detail View ---
function renderCountryDetail(country, borderCountries) {
detailStatus.classList.add('hidden');
detailContainer.classList.remove('hidden');

const nativeNameObj = country.name.nativeName ? Object.values(country.name.nativeName)[0] : null;
const nativeName = nativeNameObj ? nativeNameObj.common : country.name.common;
const currencies = country.currencies ? Object.values(country.currencies).map(c => c.name).join(', ') : 'N/A';
const languages = country.languages ? Object.values(country.languages).join(', ') : 'N/A';
const capital = country.capital ? country.capital.join(', ') : 'N/A';
const tld = country.tld ? country.tld.join(', ') : 'N/A';

const bordersHTML = borderCountries.length > 0
? borderCountries.map(b => `
<a href="detail.html?code=${b.cca3}" class="px-6 py-1.5 text-sm font-light rounded shadow-sm bg-white dark:bg-darkBlue hover:opacity-80 transition">
${b.name.common}
</a>
`).join('')
: '<span class="text-sm font-light text-darkGray">None</span>';

detailContainer.innerHTML = `
<div>
<img src="${country.flags.svg}" alt="Flag of ${country.name.common}" class="w-full max-h-[400px] object-cover shadow-md" />
</div>

<div>
<h1 class="text-2xl sm:text-3xl font-extrabold mb-8">${country.name.common}</h1>

<div class="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12">
<div class="space-y-2.5 font-light">
<p><span class="font-semibold">Native Name:</span> ${nativeName}</p>
<p><span class="font-semibold">Population:</span> ${country.population.toLocaleString()}</p>
<p><span class="font-semibold">Region:</span> ${country.region}</p>
<p><span class="font-semibold">Sub Region:</span> ${country.subregion || 'N/A'}</p>
<p><span class="font-semibold">Capital:</span> ${capital}</p>
</div>

<div class="space-y-2.5 font-light">
<p><span class="font-semibold">Top Level Domain:</span> ${tld}</p>
<p><span class="font-semibold">Currencies:</span> ${currencies}</p>
<p><span class="font-semibold">Languages:</span> ${languages}</p>
</div>
</div>

<div class="flex flex-col sm:flex-row sm:items-center gap-4">
<span class="font-semibold whitespace-nowrap">Border Countries:</span>
<div class="flex flex-wrap gap-2.5">
${bordersHTML}
</div>
</div>
</div>
`;
}

// Initialize
initTheme();
fetchCountryDetail();
