// ============================================================================
// DOM ELEMENT REFERENCES
// ============================================================================
const countriesGrid = document.getElementById('countries-grid');
const searchInput = document.getElementById('search-input');
const regionFilter = document.getElementById('region-filter');
const statusMessage = document.getElementById('status-message');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const themeText = document.getElementById('theme-text');

// ============================================================================
// STATE & API CONFIGURATION
// ============================================================================
let allCountries = [];
const API_BASE = 'https://restcountries.com';

// ============================================================================
// THEME SWITCHER (LIGHT / DARK MODE WITH LOCALSTORAGE PERSISTENCE)
// ============================================================================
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

// Toggle theme on button click and save preference to localStorage
themeToggle.addEventListener('click', () => {

    const isDark = document.documentElement.classList.toggle('dark');

    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeIcon.textContent = isDark ? '☀️' : '🌙';
    themeText.textContent = isDark ? 'Light Mode' : 'Dark Mode';
});



// ============================================================================
// DATA FETCHING (LIVE REST API WITH LOCAL DATA.JSON FALLBACK)
// ============================================================================

async function fetchCountries() {
    try {
        // 1. Attempt to fetch live data from REST Countries API (filtering fields for speed)
        const response = await fetch(`${API_BASE}/all?fields=name,population,region,capital,flags,cca3`);

        if (!response.ok) throw new Error('API unavailable');
        allCountries = await response.json();

    } catch (apiError) {
        // 2. Fallback to local data.json if live API is down or blocked by CORS
        console.warn('Live API blocked/unavailable, loading local data.json...', apiError);

        try {
            const localRes = await fetch('./data.json');
            if (!localRes.ok) throw new Error('Local data.json not found');
            const localData = await localRes.json();


            // Normalize v2/local schema to match v3.1 API structure so renderCountries() works seamlessly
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

    // Sort countries alphabetically by common name
    allCountries.sort((a, b) => a.name.common.localeCompare(b.name.common));
    statusMessage.classList.add('hidden');
    renderCountries(allCountries);
}


// ============================================================================
// DOM RENDERING (BUILD COUNTRY CARDS)
// ============================================================================

function renderCountries(countries) {
    countriesGrid.innerHTML = '';


    if (countries.length === 0) {

        statusMessage.textContent = 'No countries match your search.';
        statusMessage.classList.remove('hidden');
        return;
    }

    statusMessage.classList.add('hidden');

    // Create an anchor card for each country linking to detail.html?code=CCA3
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

// ============================================================================
// SEARCH & REGION FILTERING
// ============================================================================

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

// ============================================================================
// INITIALIZE APPLICATION
// ============================================================================
initTheme();
fetchCountries();
