import { useNavigation } from './scripts/useNavigation.js';
import { useSupaPlayers } from './scripts/useSupaPlayers.js';
import { fetchBGGStats } from './scripts/bgg_api.js';
import { fetchMarineWeather } from './scripts/open_meteo_api.js';

const { createApp, onMounted } = Vue;

createApp({
    setup() {
        const nav = useNavigation();
        const players = useSupaPlayers();

        onMounted(() => {
            fetchBGGStats();
            fetchMarineWeather();
            document.getElementById('refresh').addEventListener('click', fetchMarineWeather);
        });

        return { ...nav, ...players };
    }
}).mount('#vue_app');