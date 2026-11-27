// Farmer Dashboard Logic

function showFarmerSection(sectionId) {
    document.querySelectorAll('#farmerDashboard .nav-item').forEach(item => {
        item.classList.remove('active');
    });

    const clickedItem = Array.from(document.querySelectorAll('#farmerDashboard .nav-item')).find(item =>
        item.getAttribute('onclick') && item.getAttribute('onclick').includes(sectionId)
    );
    if (clickedItem) {
        clickedItem.classList.add('active');
    }

    document.querySelectorAll('#farmerDashboard .dashboard-content').forEach(content => {
        content.classList.remove('active');
    });
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
    }

    if (sectionId === 'weather') {
        fetchWeather();
    }
    closeSidebar();
}

function showPostModal(type) {
    if (type) {
        document.getElementById('postType').value = type;
    }
    document.getElementById('postModal').style.display = 'block';
}

function submitPost() {
    const postType = document.getElementById('postType').value;
    const description = document.getElementById('postDescription').value.trim();
    const location = document.getElementById('postLocation').value.trim();
    const mediaFile = document.getElementById('postMedia').files[0];

    if (!description) {
        alert('Please enter a description for your post.');
        return;
    }

    const userName = currentUser.name ? currentUser.name.charAt(0).toUpperCase() + currentUser.name.slice(1) : 'You';
    const userInitials = currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U';
    const userLocation = location || 'Your Location';

    const newPost = document.createElement('div');
    newPost.className = 'feed-post';
    newPost.style.animation = 'fadeIn 0.5s ease-out';

    const postTypeLabels = {
        photo: 'Photo',
        video: 'Video',
        question: 'Question for Experts',
        update: 'Field Update'
    };
    const postTypeLabel = postTypeLabels[postType] || 'Update';

    const mediaId = 'post-media-' + Date.now();
    const mediaPlaceholder = mediaFile
        ? `<div class="post-media-container" data-media-id="${mediaId}" style="margin: 14px 0;"></div>`
        : '';

    newPost.innerHTML = `
        <div class="post-header">
            <div class="post-avatar">${escapeHtml(userInitials)}</div>
            <div>
                <h4>${escapeHtml(userName)}</h4>
                <p class="post-meta">Just now • ${escapeHtml(userLocation)}</p>
            </div>
        </div>
        <p><strong>${escapeHtml(postTypeLabel)}:</strong> ${escapeHtml(description)}</p>
        ${mediaPlaceholder}
        <div class="post-actions">
            <button type="button" class="action-btn" onclick="likePost(this)">
                <i class="fas fa-thumbs-up"></i> Like (0)
            </button>
            <button type="button" class="action-btn" onclick="commentPost(this)">
                <i class="fas fa-comment"></i> Comment (0)
            </button>
            <button type="button" class="action-btn" onclick="sharePost(this)">
                <i class="fas fa-share"></i> Share
            </button>
        </div>
    `;

    if (mediaFile) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const mediaType = mediaFile.type.startsWith('image/') ? 'image' : 'video';
            const mediaContainer = newPost.querySelector(`[data-media-id="${mediaId}"]`);
            if (mediaContainer) {
                if (mediaType === 'image') {
                    mediaContainer.innerHTML = `<img src="${e.target.result}" alt="Post media" style="width: 100%; max-height: 400px; object-fit: cover; border-radius: 12px;">`;
                } else {
                    mediaContainer.innerHTML = `<video src="${e.target.result}" controls style="width: 100%; max-height: 400px; border-radius: 12px;"></video>`;
                }
            }
        };
        reader.readAsDataURL(mediaFile);
    }

    const communityFeed = document.getElementById('communityFeed');
    if (communityFeed) {
        communityFeed.insertBefore(newPost, communityFeed.firstChild);
    }

    document.getElementById('postDescription').value = '';
    document.getElementById('postLocation').value = '';
    document.getElementById('postMedia').value = '';
    document.getElementById('postType').value = 'photo';

    closeModal('postModal');
    showSuccessMessage('Post shared successfully!');
}

// Trending Crop Prices
const regionalCropPrices = {
    maharashtra: {
        wheat: { price: '₹2,150/quintal', change: '+5.2% from last week', up: true },
        rice: { price: '₹1,890/quintal', change: '+2.8% from last week', up: true },
        sugarcane: { price: '₹350/quintal', change: '-1.5% from last week', up: false },
        cotton: { price: '₹6,250/quintal', change: '+8.1% from last week', up: true },
        tomato: { price: '₹1,200/quintal', change: '+12.3% from last week', up: true },
        onion: { price: '₹950/quintal', change: '-3.2% from last week', up: false }
    },
    punjab: {
        wheat: { price: '₹2,275/quintal', change: '+6.0% from last week', up: true },
        rice: { price: '₹2,180/quintal', change: '+4.1% from last week', up: true },
        sugarcane: { price: '₹380/quintal', change: '+1.8% from last week', up: true },
        cotton: { price: '₹6,100/quintal', change: '-0.9% from last week', up: false },
        tomato: { price: '₹1,150/quintal', change: '+5.4% from last week', up: true },
        onion: { price: '₹890/quintal', change: '-2.1% from last week', up: false }
    },
    'uttar-pradesh': {
        wheat: { price: '₹2,190/quintal', change: '+4.5% from last week', up: true },
        rice: { price: '₹1,950/quintal', change: '+3.0% from last week', up: true },
        sugarcane: { price: '₹360/quintal', change: '+2.2% from last week', up: true },
        cotton: { price: '₹5,980/quintal', change: '-1.4% from last week', up: false },
        tomato: { price: '₹1,050/quintal', change: '+7.8% from last week', up: true },
        onion: { price: '₹920/quintal', change: '+1.1% from last week', up: true }
    },
    gujarat: {
        wheat: { price: '₹2,210/quintal', change: '+3.9% from last week', up: true },
        rice: { price: '₹1,980/quintal', change: '+1.7% from last week', up: true },
        sugarcane: { price: '₹340/quintal', change: '-0.8% from last week', up: false },
        cotton: { price: '₹6,450/quintal', change: '+9.4% from last week', up: true },
        tomato: { price: '₹1,280/quintal', change: '+10.2% from last week', up: true },
        onion: { price: '₹1,020/quintal', change: '+3.6% from last week', up: true }
    },
    rajasthan: {
        wheat: { price: '₹2,240/quintal', change: '+4.8% from last week', up: true },
        rice: { price: '₹1,860/quintal', change: '-1.2% from last week', up: false },
        sugarcane: { price: '₹335/quintal', change: '-2.0% from last week', up: false },
        cotton: { price: '₹6,180/quintal', change: '+6.3% from last week', up: true },
        tomato: { price: '₹1,110/quintal', change: '+4.9% from last week', up: true },
        onion: { price: '₹980/quintal', change: '+2.5% from last week', up: true }
    },
    karnataka: {
        wheat: { price: '₹2,120/quintal', change: '+2.4% from last week', up: true },
        rice: { price: '₹2,050/quintal', change: '+5.1% from last week', up: true },
        sugarcane: { price: '₹370/quintal', change: '+3.3% from last week', up: true },
        cotton: { price: '₹6,310/quintal', change: '+7.0% from last week', up: true },
        tomato: { price: '₹1,350/quintal', change: '+14.0% from last week', up: true },
        onion: { price: '₹1,080/quintal', change: '-1.7% from last week', up: false }
    }
};

function updateCropPrices(region) {
    const prices = regionalCropPrices[region] || regionalCropPrices.maharashtra;
    document.querySelectorAll('#cropGrid .crop-card').forEach(card => {
        const cropKey = card.getAttribute('data-crop');
        const info = prices[cropKey];
        if (!info) return;

        const priceEl = card.querySelector('.crop-price');
        const trendEl = card.querySelector('.price-trend');
        if (priceEl) priceEl.textContent = info.price;
        if (trendEl) {
            trendEl.className = `price-trend ${info.up ? 'trend-up' : 'trend-down'}`;
            trendEl.innerHTML = `<i class="fas ${info.up ? 'fa-arrow-up' : 'fa-arrow-down'}"></i> ${escapeHtml(info.change)}`;
        }
    });
}

// Marketplace filtering
function filterMarketplaceProducts() {
    const category = document.getElementById('marketplaceCategoryFilter').value;
    const priceRange = document.getElementById('marketplacePriceFilter').value;
    const location = document.getElementById('marketplaceLocationFilter').value;

    document.querySelectorAll('#productGrid .product-card').forEach(card => {
        const cardCategory = card.getAttribute('data-category') || '';
        const cardPrice = Number(card.getAttribute('data-price') || 0);
        const cardLocation = card.getAttribute('data-location') || '';

        const matchesCategory = category === 'all' || cardCategory === category;
        const matchesLocation = location === 'all' || cardLocation === location;

        let matchesPrice = true;
        if (priceRange === 'under-500') matchesPrice = cardPrice < 500;
        else if (priceRange === '500-1000') matchesPrice = cardPrice >= 500 && cardPrice <= 1000;
        else if (priceRange === '1000-2000') matchesPrice = cardPrice > 1000 && cardPrice <= 2000;
        else if (priceRange === 'above-2000') matchesPrice = cardPrice > 2000;

        card.style.display = (matchesCategory && matchesPrice && matchesLocation) ? 'flex' : 'none';
    });
}

function toggleFavorite(button) {
    if (!button) return;
    const active = button.classList.toggle('liked');
    button.style.background = active ? '#e91e63' : '';
    button.style.borderColor = active ? '#e91e63' : '';
    button.style.color = active ? 'white' : '';
}

// Weather API Configuration
const WEATHER_API_KEY = '46b9355519cd039736bcbdcd34572f9b';
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const WEATHER_FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';
let currentWeatherCity = 'Pune';

const weatherIcons = {
    '01d': 'fa-sun',
    '01n': 'fa-moon',
    '02d': 'fa-cloud-sun',
    '02n': 'fa-cloud-moon',
    '03d': 'fa-cloud',
    '03n': 'fa-cloud',
    '04d': 'fa-cloud',
    '04n': 'fa-cloud',
    '09d': 'fa-cloud-rain',
    '09n': 'fa-cloud-rain',
    '10d': 'fa-cloud-sun-rain',
    '10n': 'fa-cloud-moon-rain',
    '11d': 'fa-bolt',
    '11n': 'fa-bolt',
    '13d': 'fa-snowflake',
    '13n': 'fa-snowflake',
    '50d': 'fa-smog',
    '50n': 'fa-smog'
};

async function fetchWeather(city = null) {
    const cityName = (city || currentWeatherCity).trim();
    const loadingEl = document.getElementById('weatherLoading');
    const contentEl = document.getElementById('weatherContent');
    const errorEl = document.getElementById('weatherError');

    if (loadingEl) loadingEl.style.display = 'block';
    if (contentEl) contentEl.style.display = 'none';
    if (errorEl) errorEl.style.display = 'none';

    if (!WEATHER_API_KEY || WEATHER_API_KEY === 'YOUR_API_KEY') {
        if (loadingEl) loadingEl.style.display = 'none';
        showWeatherError('Please set your OpenWeatherMap API key in farmer.js.');
        return;
    }

    try {
        const response = await fetch(`${WEATHER_API_URL}?q=${encodeURIComponent(cityName)}&appid=${WEATHER_API_KEY}&units=metric`);
        if (!response.ok) {
            throw new Error(`Weather API error: ${response.status}`);
        }

        const data = await response.json();
        updateWeatherDisplay(data);
        currentWeatherCity = cityName;
        if (contentEl) contentEl.style.display = 'block';
        fetchWeatherForecast(cityName);
    } catch (error) {
        if (contentEl) contentEl.style.display = 'none';
        showWeatherError(`Unable to fetch weather data: ${error.message}. Please check your API key or try a different city.`);
    } finally {
        if (loadingEl) loadingEl.style.display = 'none';
    }
}

function updateWeatherDisplay(data) {
    const locationEl = document.getElementById('weatherLocation');
    if (locationEl) {
        locationEl.textContent = `${data.name}, ${data.sys.country}`;
    }

    const tempEl = document.getElementById('weatherTemp');
    if (tempEl) {
        tempEl.textContent = `${Math.round(data.main.temp)}°C`;
    }

    const descEl = document.getElementById('weatherDescription');
    const iconEl = document.getElementById('weatherIcon');
    if (descEl) {
        descEl.textContent = data.weather[0].description.charAt(0).toUpperCase() + data.weather[0].description.slice(1);
    }
    if (iconEl) {
        const iconCode = data.weather[0].icon;
        const iconClass = weatherIcons[iconCode] || 'fa-sun';
        iconEl.className = `fas ${iconClass}`;
    }

    const visibilityEl = document.getElementById('weatherVisibility');
    if (visibilityEl) {
        visibilityEl.textContent = data.visibility ? `${(data.visibility / 1000).toFixed(1)} km` : 'N/A';
    }

    const humidityEl = document.getElementById('weatherHumidity');
    if (humidityEl) {
        humidityEl.textContent = `${data.main.humidity}%`;
    }

    const windEl = document.getElementById('weatherWind');
    if (windEl) {
        windEl.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    }

    const feelsLikeEl = document.getElementById('weatherFeelsLike');
    if (feelsLikeEl) {
        feelsLikeEl.textContent = `${Math.round(data.main.feels_like)}°C`;
    }
}

async function fetchWeatherForecast(city) {
    try {
        const response = await fetch(`${WEATHER_FORECAST_URL}?q=${encodeURIComponent(city)}&appid=${WEATHER_API_KEY}&units=metric`);
        if (!response.ok) return;

        const data = await response.json();
        updateForecastDisplay(data);
    } catch (error) {
        console.error('Forecast fetch error:', error);
    }
}

function updateForecastDisplay(data) {
    const forecastEl = document.getElementById('weatherForecast');
    if (!forecastEl || !data || !Array.isArray(data.list)) return;

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const forecastsByDay = {};

    data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayKey = date.toDateString();
        const diffFromNoon = Math.abs(date.getHours() - 12);
        if (!forecastsByDay[dayKey] || diffFromNoon < forecastsByDay[dayKey].diff) {
            forecastsByDay[dayKey] = { item, diff: diffFromNoon };
        }
    });

    const entries = Object.values(forecastsByDay).slice(0, 5);
    if (entries.length === 0) return;

    forecastEl.style.gridTemplateColumns = `repeat(${entries.length}, 1fr)`;
    forecastEl.innerHTML = entries.map(({ item }) => {
        const date = new Date(item.dt * 1000);
        const dayName = days[date.getDay()];
        const iconCode = item.weather[0].icon;
        const iconClass = weatherIcons[iconCode] || 'fa-sun';
        const temp = Math.round(item.main.temp);
        return `
            <div>
                <p style="margin: 0; font-size: 12px;">${dayName}</p>
                <i class="fas ${iconClass}"></i>
                <p style="margin: 5px 0 0 0; font-size: 14px;"><strong>${temp}°</strong></p>
            </div>
        `;
    }).join('');
}

function showWeatherError(message) {
    const errorEl = document.getElementById('weatherError');
    const errorMsgEl = document.getElementById('weatherErrorMessage');
    if (errorEl) errorEl.style.display = 'block';
    if (errorMsgEl) errorMsgEl.textContent = message;
}

function searchWeather() {
    const cityInput = document.getElementById('weatherCityInput');
    if (cityInput && cityInput.value.trim()) {
        fetchWeather(cityInput.value.trim());
    } else {
        alert('Please enter a city name');
    }
}

function getCurrentLocationWeather() {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            if (!WEATHER_API_KEY || WEATHER_API_KEY === 'YOUR_API_KEY') {
                showWeatherError('Please set your OpenWeatherMap API key in farmer.js');
                return;
            }

            const loadingEl = document.getElementById('weatherLoading');
            const contentEl = document.getElementById('weatherContent');
            const errorEl = document.getElementById('weatherError');

            if (loadingEl) loadingEl.style.display = 'block';
            if (contentEl) contentEl.style.display = 'none';
            if (errorEl) errorEl.style.display = 'none';

            try {
                const response = await fetch(`${WEATHER_API_URL}?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric`);
                if (!response.ok) throw new Error('Location weather fetch failed');

                const data = await response.json();
                updateWeatherDisplay(data);
                currentWeatherCity = data.name;
                if (contentEl) contentEl.style.display = 'block';
                fetchWeatherForecast(data.name);
            } catch (error) {
                if (contentEl) contentEl.style.display = 'none';
                showWeatherError('Unable to fetch weather for your location');
            } finally {
                if (loadingEl) loadingEl.style.display = 'none';
            }
        },
        () => {
            alert('Unable to get your location. Please allow location access or search for a city manually.');
        }
    );
}

// Initialize Farmer page
document.addEventListener('DOMContentLoaded', function () {
    if (!currentUser.type || currentUser.type !== 'farmer') {
        currentUser = { type: 'farmer', name: 'Farmer', email: currentUser.email || '' };
    }
    updateHeader();

    const fab = document.getElementById('fab');
    if (fab) {
        fab.onclick = function () {
            showPostModal();
        };
    }
});

