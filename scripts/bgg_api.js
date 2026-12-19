// BOARDGAMEGEEK API
const BGG_GAME_ID = '4174'; 
const BGG_URL = `https://corsproxy.io/?${encodeURIComponent(`https://boardgamegeek.com/xmlapi/boardgame/${BGG_GAME_ID}`)}`;

export async function fetchBGGStats() {
    const controller = new AbortController();
    // Если запрос длится дольше 3 сек, принудительно обрываем его
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    try {
        const response = await fetch(BGG_URL, { signal: controller.signal });
        clearTimeout(timeoutId); // Запрос успел, отменяем таймер

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const textData = await response.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(textData, "text/xml");
        
        if (xmlDoc.querySelector("parsererror")) throw new Error("Ошибка парсинга XML");
        
        const rating = xmlDoc.querySelector("average")?.getAttribute("value");
        const owners = xmlDoc.querySelector("owned")?.getAttribute("value");
        const year = xmlDoc.querySelector("yearpublished")?.getAttribute("value");
        
        document.getElementById('bgg-rating').innerText = (rating ? parseFloat(rating).toFixed(1) : "6.5") + " / 10";
        document.getElementById('bgg-owners').innerText = owners ? Number(owners).toLocaleString('ru-RU') : "5 200";
        document.getElementById('bgg-year').innerText = year || "2002";
        
    } catch (error) {
        clearTimeout(timeoutId);
        console.warn("BGG API недоступен или медленный, используем резервные данные:", error.message);
        
        // показываем статические данные, чтобы верстка не ломалась
        document.getElementById('bgg-rating').innerText = "6.5 / 10";
        document.getElementById('bgg-owners').innerText = "5 200";
        document.getElementById('bgg-year').innerText = "2002";
        
        const bggError = document.getElementById('bgg-error');
        if (bggError) {
            bggError.style.display = 'block';
            bggError.innerText = "API BoardGameGeek отвечает слишком долго, показаны кэшированные данные.";
        }
    }
}