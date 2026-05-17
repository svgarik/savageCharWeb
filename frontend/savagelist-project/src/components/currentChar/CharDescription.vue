<script setup>
    import { onMounted, computed, ref, watch } from 'vue';
    import { useRouter } from 'vue-router';
    import { storeToRefs } from 'pinia';
    import { useCurrentCharacterStore } from '@/stores/currentCharacter';
    import useUserStore from '@/stores/user';
    import useRacesStore from '@/stores/races';

    const router = useRouter();
    const charStore = useCurrentCharacterStore();

    const userStore = useUserStore()
    const { token } = storeToRefs(userStore)

    const racesStore = useRacesStore();

    // При монтировании загружаем данные

    onMounted(async () => {
        await charStore.fetchCharacter(token.value);
        if (racesStore.races.length === 0) {
            await racesStore.getRaces(token.value);
        }
    });

    const char = computed(() => charStore.character);

    const advanceNotes = ref({});

    watch(() => char.value, (newChar) => {
        if (!newChar) return;
        
        const notesMap = {};
        const backendNotes = newChar.advances || [];
        
        // Перебираем уровни от 1 до текущего advance персонажа
        for (let i = 1; i <= (newChar.advance || 0); i++) {
            // Ищем запись для конкретного номера повышения
            const found = backendNotes.find(n => n.advanceNumber === i);
            notesMap[i] = found ? found.note : '';
        }
        
        advanceNotes.value = notesMap;
    }, { immediate: true, deep: true });

    const advances = computed(() => {
        if (!char.value) return [];
        return Array.from({ length: char.value.advance || 0 }, (_, i) => i + 1);
    });

    // АВТО-РАНГ: Следим за уровнем и меняем ранг (SWADE 4th Edition)
    watch(() => char.value?.advance, (newLevel) => {
        if (newLevel === undefined || !char.value) return;

        if (newLevel >= 16) char.value.rank = 'legendary';
        else if (newLevel >= 12) char.value.rank = 'heroic';
        else if (newLevel >= 8) char.value.rank = 'veteran';
        else if (newLevel >= 4) char.value.rank = 'seasoned';
        else char.value.rank = 'novice';
    });

    // МЕТОД ВОЗВРАТА
    const goBack = () => {
        charStore.clearCharacter(); // Очищаем стор
        router.push({ name: 'characters' });
    };

    const saveChanges = async () => {
        if (!char.value) return;

        const updateData = {
            name: char.value.name,
            isWildCard: char.value.isWildCard,
            advance: char.value.advance,
            weight: char.value.weight,
            
            // Передаем обновленное имя расы
            race: char.value.race?.id || null,
            
            // Собираем блок описания, безопасно подмешивая новые значения
            description: {
                ...(char.value.description || {}),
                gender: char.value.description?.gender || '',
                age: char.value.description?.age || '',
                height: char.value.description?.height || 0,
                background: char.value.description?.background || '',
                notes: char.value.description?.notes || ''
            }
        };

        const advancesPayload = Object.entries(advanceNotes.value).map(([num, text]) => ({
            advanceNumber: Number(num),
            note: text
        }));

        console.log("1. Основные данные:", updateData);
        console.log("2. Отдельный пакет истории повышений:", advancesPayload);
        
        // Вызываем два метода стора последовательно
        await charStore.updateCharacter(updateData, token.value);
        await charStore.updateCharacterAdvances(char.value.id, advancesPayload, token.value);
    };
</script>

<template>
    <div v-if="charStore.loading" class="loader">Загрузка...</div>
    
    <div v-else-if="char" class="character-page">

        <div class="top-bar">
            <button @click="goBack" class="back-btn">← К списку персонажей</button>
            <h2 class="char-name-display">{{ char.name || 'Без имени' }}</h2>
        </div>

        <div class="info-grid">
            <!-- Левая колонка: Основное -->
            <section class="info-card">
                <header>Общая информация</header>
                <div class="field-group">
                    <label>Имя персонажа</label>
                    <input v-model="char.name" type="text" placeholder="Введите имя...">
                </div>

                <div class="row">
                    <div class="field-group">
                        <label>Раса</label>
                        <select v-model="(char.race ??= { id: null }).id">
                            <option :value="null">Без расы</option>
                            <option 
                                v-for="race in racesStore.races" 
                                :key="race.id" 
                                :value="race.id"
                            >
                                {{ race.name }}
                            </option>
                        </select>
                    </div>
                    <div class="field-group checkbox-group">
                        <label>Дикая карта</label>
                        <input v-model="char.isWildCard" type="checkbox">
                    </div>
                </div>

                <div class="row">
                    <div class="field-group">
                        <label>Ранг</label>
                        <select v-model="char.rank" disabled class="disabled-select">
                            <option value="novice">Новичок</option>
                            <option value="seasoned">Закаленный</option>
                            <option value="veteran">Ветеран</option>
                            <option value="heroic">Герой</option>
                            <option value="legendary">Легенда</option>
                        </select>
                    </div>
                    <div class="field-group">
                        <label>Повышений (Advance)</label>
                        <input v-model.number="char.advance" type="number" min="0">
                    </div>
                </div>
            </section>

            <!-- Правая колонка: Внешность из description -->
            <section class="info-card">
                <header>Внешность и физические данные</header>
                <div class="row">
                    <div class="field-group">
                        <label>Пол</label>
                        <input v-model="char.description.gender" type="text">
                    </div>
                    <div class="field-group">
                        <label>Возраст</label>
                        <input v-model="char.description.age" type="text">
                    </div>
                </div>
                <div class="row">
                    <div class="field-group">
                        <label>Рост (см)</label>
                        <input v-model.number="char.description.height" type="number">
                    </div>
                    <div class="field-group">
                        <label>Вес (кг)</label>
                        <input v-model.number="char.weight" type="number">
                    </div>
                </div>
            </section>
        </div>

        <!-- Нижняя секция: Заметки о повышениях -->
        <section class="info-card advances-section" v-if="advances.length > 0">
            <header>История повышений (Ранги)</header>
            <div class="advances-list">
                <div v-for="idx in advances" :key="idx" class="advance-item">
                    <span>#{{ idx }}</span>
                    
                    <input 
                        v-model="advanceNotes[idx]" 
                        type="text" 
                        placeholder="Что было взято на этом уровне?"
                    >
                </div>
            </div>
        </section>

        <!-- Большая секция: Биография и заметки -->
        <section class="info-card">
            <header>Детали биографии</header>
            <div class="field-group">
                <label>Предыстория</label>
                <textarea v-model="char.description.background" rows="4"></textarea>
            </div>
            <div class="field-group">
                <label>Личные заметки</label>
                <textarea v-model="char.description.notes" rows="3"></textarea>
            </div>
        </section>

        <div class="actions">
            <button @click="saveChanges" class="save-btn">Сохранить изменения</button>
        </div>
    </div>
</template>

<style scoped>
.character-page {
    padding: 20px;
    max-width: 1000px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
}

/* Стили карточек */
.info-card {
    background: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    border-top: 4px solid #dccc94; /* Твой золотой цвет */
}

.info-card header {
    font-weight: bold;
    font-size: 1.1rem;
    color: #1e2329;
    margin-bottom: 15px;
    border-bottom: 1px solid #eee;
    padding-bottom: 5px;
}

/* Стили полей ввода */
.field-group {
    display: flex;
    flex-direction: column;
    margin-bottom: 15px;
}

.row {
    display: flex;
    gap: 15px;
}

.row .field-group {
    flex: 1;
}

label {
    font-size: 0.85rem;
    color: #666;
    margin-bottom: 4px;
}

input[type="text"],
input[type="number"],
select,
textarea {
    padding: 8px 12px;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-family: inherit;
}

input:focus {
    outline: none;
    border-color: #dccc94;
}

.checkbox-group {
    flex-direction: row !important;
    align-items: center;
    gap: 10px;
    justify-content: center;
}

/* Секция повышений */
.advances-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.advance-item {
    display: flex;
    align-items: center;
    gap: 10px;
}

.advance-item span {
    font-weight: bold;
    color: #dccc94;
    min-width: 30px;
}

.advance-item input {
    flex: 1;
}

/* Кнопка сохранения */
.actions {
    display: flex;
    justify-content: flex-end;
}

.save-btn {
    background-color: #1e2329;
    color: #dccc94;
    border: 1px solid #dccc94;
    padding: 10px 25px;
    border-radius: 4px;
    cursor: pointer;
    font-weight: bold;
    transition: 0.3s;
}

.save-btn:hover {
    background-color: #dccc94;
    color: #1e2329;
}

.loader {
    text-align: center;
    padding: 50px;
    color: #666;
}

/* Адаптивность для мобилок */
@media (max-width: 768px) {
    .info-grid {
        grid-template-columns: 1fr;
    }
}

.top-bar {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 10px;
}

.back-btn {
    background: none;
    border: none;
    color: #666;
    cursor: pointer;
    font-size: 0.9rem;
    padding: 5px 0;
    transition: 0.2s;
}

.back-btn:hover {
    color: #1e2329;
    text-decoration: underline;
}

.char-name-display {
    margin: 0;
    color: #1e2329;
}

.actions {
    display: flex;
    justify-content: flex-end;
    gap: 15px; /* Расстояние между кнопками */
}

.cancel-btn {
    background-color: transparent;
    color: #666;
    border: 1px solid #ccc;
    padding: 10px 25px;
    border-radius: 4px;
    cursor: pointer;
}

.cancel-btn:hover {
    background-color: #eee;
}

.disabled-select {
    background-color: #f0f0f0;
    cursor: not-allowed;
    color: #333;
    font-weight: bold;
}
</style>