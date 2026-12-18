// ============================================================================
// DOM ELEMENT REFERENCES
// ============================================================================
const detailContainer = document.getElementById('country-detail');
const detailStatus = document.getElementById('detail-status');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const themeText = document.getElementById('theme-text');

// ============================================================================
// EXTERNAL API & TILE ENDPOINTS (ALL FREE, NO API KEYS REQUIRED)
// ============================================================================
const API_BASE = 'https://restcountries.com' + '/v3.1';
const WIKI_API = 'https://wikipedia.org' + '/api/rest_v1/page/summary';
const YT_EMBED = 'https://youtube.com' + '/embed';
const YT_SEARCH = 'https://youtube.com' + '/results';
const OSM_TILES = 'https://{s}.tile.openstreetmap.org' + '/{z}/{x}/{y}.png';


// ============================================================================
// THEME SWITCHER (SYNCHRONIZED WITH INDEX.HTML VIA LOCALSTORAGE)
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

themeToggle.addEventListener('click', () => {

    const isDark = document.documentElement.classList.toggle('dark');

    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeIcon.textContent = isDark ? '☀️' : '🌙';
    themeText.textContent = isDark ? 'Light Mode' : 'Dark Mode';
});

// ============================================================================
// HELPER 1: FETCH CULTURAL & HISTORICAL STORY FROM WIKIPEDIA ACTION API
// ============================================================================

async function fetchCountryPresentation(countryName) {
    try {
        const endpoint = 'https://wikipedia.org' + '/w/api.php';
        const params = new URLSearchParams({
            action: 'query',
            format: 'json',
            origin: '*',
            prop: 'extracts',
            exintro: '1',
            explaintext: '1',
            redirects: '1',
            titles: countryName
        });

        const res = await fetch(`${endpoint}?${params.toString()}`);
        if (!res.ok) return null;

        const data = await res.json();
        const pages = data.query?.pages;
        if (!pages) return null;

        const page = Object.values(pages)[0];
        if (!page || page.missing || !page.extract) return null;

        return {
            extract: page.extract,
            wikiUrl: `https://wikipedia.org` + `/wiki/${encodeURIComponent(page.title)}`
        };
    } catch {
        return null;
    }
}

// ============================================================================
// HELPER 2: FETCH CURATED VIDEO ID FROM LOCAL VIDEOS.JSON
// ============================================================================
async function fetchCountryVideo(code) {
    try {
        const res = await fetch('./videos.json');
        return res.ok ? (await res.json())[code] || null : null;

    } catch {
        return null;
    }
}

// ============================================================================
// MAIN LOADER: FETCH COUNTRY DETAILS, BORDERS, STORY & VIDEO
// ============================================================================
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

        const [presentation, videoEntry] = await Promise.all([
            fetchCountryPresentation(country.name.common),
            fetchCountryVideo(code)
        ]);
        renderCountryDetail(country, borderCountries, presentation, videoEntry);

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
                languages: match.languages ? match.languages.map(l => l.name) : [],
                latlng: match.latlng || [20, 0]
            };

            const borderCountries = (match.borders || [])
                .map(borderCode => localData.find(c => c.alpha3Code === borderCode))
                .filter(Boolean)
                .map(b => ({ name: { common: b.name }, cca3: b.alpha3Code }));

            const [presentation, videoEntry] = await Promise.all([

                fetchCountryPresentation(normalizedCountry.name.common),
                fetchCountryVideo(code)
            ]);

            renderCountryDetail(normalizedCountry, borderCountries, presentation, videoEntry);

        } catch (localError) {
            detailStatus.textContent = `Error: ${localError.message}`;
        }
    }
}

// ============================================================================
// DOM RENDERING: STATS, STORY PRESENTATION, AUDIO, VIDEO & LEAFLET MAP
// ============================================================================

function renderCountryDetail(country, borderCountries, presentation, videoEntry) {
    detailStatus.classList.add('hidden');
    detailContainer.classList.remove('hidden');

    // Extract formatted strings for country metadata
    const nativeNameObj = country.name.nativeName ? Object.values(country.name.nativeName)[0] : null;
    const nativeName = nativeNameObj ? nativeNameObj.common : country.name.common;
    const currencies = country.currencies ? Object.values(country.currencies).map(c => c.name).join(', ') : 'N/A';
    const languages = country.languages ? Object.values(country.languages).join(', ') : 'N/A';
    const capital = country.capital ? country.capital.join(', ') : 'N/A';
    const tld = country.tld ? country.tld.join(', ') : 'N/A';

    // Generate clickable pill buttons for bordering countries
    const bordersHTML = borderCountries.length > 0
        ? borderCountries.map(b => `
        <a href="detail.html?code=${b.cca3}" class="px-6 py-1.5 text-sm font-light rounded shadow-sm bg-white dark:bg-darkBlue hover:opacity-80 transition">
        ${b.name.common}
        </a>

        `).join('')
        : '<span class="text-sm font-light text-darkGray">None</span>';

    // Rich narrative fallback if offline or Wikipedia article is unavailable
    const fallbackStory = `${country.name.common} is a nation in ${country.subregion || country.region}, centered around its capital city of 
                           ${capital}. Home to approximately ${country.population.toLocaleString()} people, its cultural identity is shaped by languages such as 
                           ${languages} and everyday commerce conducted in ${currencies}. ${borderCountries.length > 0

            ? `Sharing land borders with ${borderCountries.map(b => b.name.common).join(', ')}, it connects closely with neighboring traditions and regional trade.`
            : `Surrounded by water rather than land borders, its geography has fostered a distinct maritime heritage and regional identity.`
        }`;

    const presentationText = presentation?.extract || fallbackStory;

    // Build YouTube iframe if country exists in videos.json, otherwise show search button
    const youtubeSearchUrl = `${YT_SEARCH}?search_query=${encodeURIComponent(country.name.common + ' 4K travel highlights')}`;

    const videoSectionHTML = videoEntry?.youtubeId
        ? `<div class="aspect-video w-full rounded-lg overflow-hidden shadow-md bg-black">

                <iframe class="w-full h-full" src="${YT_EMBED}/${videoEntry.youtubeId}" title="${videoEntry.title}" frameborder="0" allowfullscreen></iframe>
            
            </div>`

        : `<a href="${youtubeSearchUrl}" target="_blank" rel="noopener noreferrer" class="inline-block px-6 py-3 rounded-md bg-red-600 text-white font-semibold text-sm hover:bg-red-700 transition">▶ Watch Video Presentation</a>`;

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

        <section class="lg:col-span-2 mt-8 pt-10 border-t border-gray-200 dark:border-gray-700 space-y-10">

            <div class="bg-white dark:bg-darkBlue p-6 sm:p-8 rounded-lg shadow-md">
                    
                <div class="flex flex-wrap items-center justify-between gap-4 mb-4">

                    <h2 class="text-xl sm:text-2xl font-extrabold">Country Presentation: ${country.name.common}</h2>
                    <button id="speak-btn" class="px-4 py-2 rounded-md text-sm font-semibold bg-veryLightGray dark:bg-veryDarkBlueBg shadow-sm hover:opacity-80 transition">🔊 Listen to Presentation</button>
                </div>
                    <p class="font-light leading-relaxed mb-4">${presentationText}</p>
                    ${presentation?.wikiUrl ? `<a href="${presentation.wikiUrl}" target="_blank" rel="noopener noreferrer" class="text-sm font-semibold underline hover:opacity-80">Read full article on Wikipedia →</a>` : ''}
                    
            </div>

                    
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-10">
                   
                <div>
                        <h2 class="text-xl sm:text-2xl font-extrabold mb-4">Video Presentation</h2>
                        ${videoSectionHTML}
                </div>

                <div>
                    <h2 class="text-xl sm:text-2xl font-extrabold mb-4">Interactive Map</h2>

                    <div id="country-map" class="w-full h-80 rounded-lg shadow-md z-0"></div>
                </div>

            </div>

        </section>`;

    if (typeof L !== 'undefined' && country.latlng) {
        const [lat, lng] = country.latlng;
        const map = L.map('country-map').setView([lat, lng], 5);
        L.tileLayer(OSM_TILES, { attribution: '&copy; OpenStreetMap contributors' }).addTo(map);
        L.marker([lat, lng]).addTo(map).bindPopup(country.name.common).openPopup();
    }

    const speakBtn = document.getElementById('speak-btn');

    speakBtn.addEventListener('click', () => {
        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            speakBtn.textContent = '🔊 Listen to Presentation';
            return;
        }
        const utterance = new SpeechSynthesisUtterance(presentationText);
        utterance.onend = () => { speakBtn.textContent = '🔊 Listen to Presentation'; };
        speakBtn.textContent = '⏹ Stop Audio';
        window.speechSynthesis.speak(utterance);
    });
}

// Initialize
initTheme();
fetchCountryDetail();