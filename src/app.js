const countriesGrid = document.getElementById('countries-grid');
const searchInput = document.getElementById('search-input');
const regionFilter = document.getElementById('region-filter');
const statusMessage = document.getElementById('status-message');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const themeText = document.getElementById('theme-text');

let allCountries = [];

const API_BASE = 'https://restcountries.com';

// --- Theme Switcher (Defaults to Light Mode) ---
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


// --- Fetch Countries (Live API with local data.json fallback) ---
async function fetchCountries() {
    try {
        const response = await fetch(`${API_BASE}/all?fields=name,population,region,capital,flags,cca3`);

        if (!response.ok) throw new Error('API unavailable');
        allCountries = await response.json();

    } catch (apiError) {
        console.warn('Live API blocked/unavailable, loading local data.json...', apiError);
        try {
            const localRes = await fetch('./data.json');
            if (!localRes.ok) throw new Error('Local data.json not found');
            const localData = await localRes.json();

            // Normalize Frontend Mentor's data.json schema to match v3.1 structure
            allCountries = localData.map(c => ({
                name: { common: c.name },
                population: c.population,
                region: c.region,
                capital: c.capital ? [c.capital] : ['N/A'],
                flags: { svg: c.flags.svg },
                cca3: c.alpha3Code
            }));
        } catch (localError) {
            statusMessage.textContent = `Error: ${localError.message}`;
            return;
        }
    }

    allCountries.sort((a, b) => a.name.common.localeCompare(b.name.common));
    statusMessage.classList.add('hidden');
    renderCountries(allCountries);
}


// --- Render Country Cards ---
function renderCountries(countries) {
    countriesGrid.innerHTML = '';

    if (countries.length === 0) {

        statusMessage.textContent = 'No countries match your search.';
        statusMessage.classList.remove('hidden');
        return;
    }

    statusMessage.classList.add('hidden');

    countries.forEach(country => {
        const card = document.createElement('a');
        card.href = `detail.html?code=${country.cca3}`;
        card.className = 'bg-white dark:bg-darkBlue rounded-md shadow-md overflow-hidden hover:-translate-y-1 transition-transform duration-200 block';

        const capital = country.capital && country.capital.length > 0 ? country.capital[0] : 'N/A';

        card.innerHTML = `
       
        <img
            src="${country.flags.svg}"
            alt="Flag of ${country.name.common}"
            class="w-full h-40 object-cover"
            loading="lazy"
        />
        
        <div class="p-6 pb-10">
            <h2 class="text-lg font-extrabold mb-4 truncate">${country.name.common}</h2>

            <p class="mb-1 font-light"><span class="font-semibold">Population:</span> ${country.population.toLocaleString()}</p>
            <p class="mb-1 font-light"><span class="font-semibold">Region:</span> ${country.region}</p>
            <p class="font-light"><span class="font-semibold">Capital:</span> ${capital}</p>

        </div>
        `;

        countriesGrid.appendChild(card);
    });
}

// --- Filter & Search ---
function filterCountries() {

    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedRegion = regionFilter.value;

    const filtered = allCountries.filter(country => {

        const matchesSearch = country.name.common.toLowerCase().includes(searchTerm);
        const matchesRegion = selectedRegion === '' || country.region === selectedRegion;
        return matchesSearch && matchesRegion;
    });

    renderCountries(filtered);
}

searchInput.addEventListener('input', filterCountries);
regionFilter.addEventListener('change', filterCountries);

// Initialize
initTheme();
fetchCountries();
