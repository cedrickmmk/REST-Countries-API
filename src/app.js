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