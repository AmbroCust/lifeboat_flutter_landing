// 2. OPEN-METEO API
const MARINE_URL = "https://marine-api.open-meteo.com/v1/marine?latitude=30.0&longitude=-40.0&current=wave_height&timezone=GMT";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast?latitude=30.0&longitude=-40.0&current=wind_speed_10m&timezone=GMT";

export function getMarineStatus(waveHeight, windSpeed) {
    if (waveHeight > 3.0 || windSpeed > 15) {
        return { text: "ШТОРМ! Высокий риск оказаться за бортом! Держись!", className: "err" };
    } else if (waveHeight > 1.5) {
        return { text: "Умеренная зыбь. Самое время проверить припасы.", className: "info" };
    } else if (windSpeed < 3) {
        return { text: "Штиль. Придётся грести (готовься к жажде!).", className: "warning" };
    } else {
        return { text: "Попутный ветер. Наслаждайтесь плаванием.", className: "success" };
    }
}

export async function fetchMarineWeather() {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const waveEl = document.getElementById('wave');
    const windEl = document.getElementById('wind');
    const statusEl = document.getElementById('sea-status');
    
    waveEl.innerHTML = '— <small>м</small>';
    windEl.innerHTML = '— <small>м/с</small>';
    statusEl.innerText = "Связь с капитанским мостиком...";
    statusEl.className = "status info";
    
    try {
        const [marineRes, weatherRes] = await Promise.all([
            fetch(MARINE_URL, { signal: controller.signal }),
            fetch(WEATHER_URL, { signal: controller.signal })
        ]);
        clearTimeout(timeoutId);
        
        if (!marineRes.ok || !weatherRes.ok) throw new Error("Сбой сети");
        
        const marineData = await marineRes.json();
        const weatherData = await weatherRes.json();
        
        const wave = marineData.current.wave_height;
        const wind = weatherData.current.wind_speed_10m;
        
        waveEl.innerHTML = `${wave.toFixed(1)} <small>м</small>`;
        windEl.innerHTML = `${wind.toFixed(1)} <small>м/с</small>`;
        
        const status = getMarineStatus(wave, wind);
        statusEl.innerText = status.text;
        statusEl.className = `status ${status.className}`;
        
    } catch (error) {
        clearTimeout(timeoutId);
        console.error("Ошибка загрузки погоды:", error.message);
        statusEl.innerText = "Радиомолчание. Чайки перехватили сигнал 📡";
        statusEl.className = "status err";
    }
}