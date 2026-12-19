// scripts/useSupaPlayers.js
const { ref, onMounted } = Vue;

const SUPABASE_URL = 'https://kpnhrgeoqxpzlwihieoi.supabase.co';
const API_KEY = 'sb_publishable_Xs73mu7U6X11eJEe_SB1tg_GlXmHayr';
const TABLE_NAME = 'player_statistics';

const api = axios.create({
    baseURL: `${SUPABASE_URL}/rest/v1/`,
    headers: {
        apikey: API_KEY,
        Authorization: `Bearer ${API_KEY}`,
        Accept: 'application/json'
    }
});

export function useSupaPlayers() {
    const rows = ref([]);
    const isStatusVisible = ref(false);
    const statusText = ref('');
    const status = ref('loading');
    const order_flag = ref(true);

    function setStatus(text, type) {
        statusText.value = text;
        status.value = type;
        isStatusVisible.value = true;
    }

    async function fetchPlayers(sort_param = 'nickname') {
        order_flag.value = !order_flag.value;
        const order_param = order_flag.value ? 'asc' : 'desc';

        setStatus('Загрузка данных из судового журнала...', 'loading');

        try {
            const { data: players } = await api.get(TABLE_NAME, {
                params: {
                    select: '*',
                    order: `${sort_param}.${order_param}`
                }
            });

            if (!players || players.length === 0) {
                rows.value = [];
                setStatus('Записей в судовом журнале пока нет.', 'warning');
                return;
            }

            rows.value = players.map(p => ({
                id: p.id ?? '—',
                nickname: p.nickname ?? 'Неизвестный',
                games: p.games_count ?? 0,
                win: p.win_count ?? 0,
                avgTime: p.average_win_time ? `${p.average_win_time} мин` : '—'
            }));

            isStatusVisible.value = false; // данные есть, статус прячем
        } catch (error) {
            console.error('Supabase:', error.response?.data || error.message);
            setStatus('Не удалось загрузить данные', 'err');
        }
    }

    onMounted(() => fetchPlayers('nickname'));

    return {
        rows,
        isStatusVisible,
        statusText,
        status,
        fetchPlayers
    };
}