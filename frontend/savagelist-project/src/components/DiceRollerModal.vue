<script setup>
    import { ref } from 'vue';

    import { useCurrentCharacterStore } from '@/stores/currentCharacter';
    import useRollsStore from '@/stores/rolls';
    import useUserStore from '@/stores/user';

    const charStore = useCurrentCharacterStore();
    const userStore = useUserStore();
    const rollsStore = useRollsStore();

    const props = defineProps({
        title: { type: String, default: 'Бросок куборов' },
        initialDie: { type: [String, Number], default: 6 },
        initialBonus: { type: Number, default: 0 },
        initialIncludeWild: { type: Boolean, default: true },
        initialWildDie: { type: [String, Number], default: 6 }
    });

    const emit = defineEmits(['close']);

    // Инициализируем стейт напрямую из пропсов — теперь это безопасно,
    // так как благодаря v-if компонент монтируется с нуля при каждом открытии!
    const parseDie = (die) => parseInt(String(die).toLowerCase().replace('d', ''), 10) || 6;

    const dieSides = ref(parseDie(props.initialDie));
    const bonus = ref(props.initialBonus || 0);
    const includeWildDie = ref(props.initialIncludeWild);
    const wildDieSides = ref(parseDie(props.initialWildDie));

    // Результаты броска
    const rollDetails = ref(null);

    // Функция одиночного броска со "взрывами" (Aces)
    const rollExplodingDie = (sides) => {
    let total = 0;
    let rolls = [];
    let currentRoll = 0;

    do {
        currentRoll = Math.floor(Math.random() * sides) + 1;
        rolls.push(currentRoll);
        total += currentRoll;
    } while (currentRoll === sides && sides > 2);

    return { total, rolls };
    };

    const handleRoll = async () => {
        const traitResult = rollExplodingDie(dieSides.value);
        
        let wildResult = null;
        let finalDieValue = traitResult.total;
        let usedWild = false;

        if (includeWildDie.value) {
            wildResult = rollExplodingDie(wildDieSides.value);
            if (wildResult.total > traitResult.total) {
            finalDieValue = wildResult.total;
            usedWild = true;
            }
        }

        const finalTotal = finalDieValue + bonus.value;

        let evaluation = 'Провал ❌';
        if (finalTotal >= 4) {
            const raises = Math.floor((finalTotal - 4) / 4);
            evaluation = raises > 0 ? `Успех Подъёмов: ${raises} ⚡` : 'Успех! 🎉';
        }

        rollDetails.value = {
            traitRolls: traitResult.rolls,
            traitTotal: traitResult.total,
            wildRolls: wildResult?.rolls || [],
            wildTotal: wildResult?.total || 0,
            usedWild,
            finalTotal,
            evaluation
        };

        // Отправляем данные на сервер, если у нас есть токен и персонаж
        if (userStore.token && charStore.character) {
            const payload = {
            // Суммируем результат куба + бонус, либо шлем чистый результат (в зависимости от требований твоего бэка)
            // Обычно шлют итоговое число со взрывами и модификатором:
                diceResult: traitResult.total + bonus.value, 
                WildDiceResult: includeWildDie.value ? (wildResult.total + bonus.value) : null,
                ability: props.title.replace('Бросок: ', '').replace('🎲', '').trim(),
                authorId: userStore.user?.id || 1, // Или откуда берется текущий ID юзера
                characterId: charStore.character.id
            };
            
            try {
            await rollsStore.createRoll(payload, userStore.token);
            console.log('Бросок успешно сохранен на сервере!');
            } catch (err) {
            console.error('Ошибка сохранения броска:', err);
            }
        }
    };
</script>

<template>
  <div class="modal-overlay" @click.self="emit('close')">
    <div class="modal-card">
      <div class="modal-header">
        <h2>{{ title }}</h2>
        <button class="close-btn" @click="emit('close')">×</button>
      </div>

      <div class="modal-body">
        <div class="roller-inputs" v-if="!rollDetails">
          <div class="input-field">
            <label>Тип кости (Размер):</label>
            <select v-model.number="dieSides">
              <option :value="4">d4</option>
              <option :value="6">d6</option>
              <option :value="8">d8</option>
              <option :value="10">d10</option>
              <option :value="12">d12</option>
            </select>
          </div>

          <div class="input-field">
            <label>Модификатор (Бонус):</label>
            <input type="number" v-model.number="bonus" placeholder="0" />
          </div>

          <div class="input-field checkbox-field">
            <input type="checkbox" id="wildDie" v-model="includeWildDie" />
            <label for="wildDie">Дикая кость (d6)</label>
          </div>

          <button class="roll-action-btn" @click="handleRoll">Бросить кубы!</button>
        </div>

        <div class="roller-results" v-else>
          <div class="result-box">
            <div class="result-row">
              <span>Кость навыка (d{{ dieSides }}):</span>
              <strong>{{ traitResultText || rollDetails.traitTotal }}</strong>
              <small v-if="rollDetails.traitRolls.length > 1">({{ rollDetails.traitRolls.join(' + ') }})</small>
            </div>
            
            <div class="result-row" v-if="includeWildDie">
                <span>Дикая кость (d{{ wildDieSides }}):</span>
                <strong :class="{ 'text-muted': !rollDetails.usedWild }">{{ rollDetails.wildTotal }}</strong>
                <small v-if="rollDetails.wildRolls.length > 1">({{ rollDetails.wildRolls.join(' + ') }})</small>
            </div>

            <hr />

            <div class="total-score-block">
              <div class="final-sum">Итого: <span>{{ rollDetails.finalTotal }}</span></div>
              <div class="verdict">{{ rollDetails.evaluation }}</div>
            </div>
          </div>

          <div class="results-actions">
            <button class="reroll-btn" @click="handleRoll">Перебросить</button>
            <button class="back-config-btn" @click="rollDetails = null">Изменить параметры</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 9999; }
.modal-card { background: #fffdf5; border: 2px solid #dccc94; border-radius: 8px; width: 90%; max-width: 400px; box-shadow: 0 4px 15px rgba(0,0,0,0.2); overflow: hidden; animation: pop 0.2s ease-out; }
@keyframes pop { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.modal-header { background: #5d4037; color: #fffdf5; padding: 12px 15px; display: flex; justify-content: space-between; align-items: center; }
.modal-header h2 { margin: 0; font-size: 1.1rem; }
.close-btn { background: none; border: none; color: #fffdf5; font-size: 1.5rem; cursor: pointer; }
.modal-body { padding: 20px; }
.input-field { display: flex; flex-direction: column; margin-bottom: 15px; gap: 5px; text-align: left;}
.input-field label { font-size: 0.85rem; font-weight: bold; color: #5d4037; }
.input-field select, .input-field input[type="number"] { padding: 8px; border: 1px solid #dccc94; border-radius: 4px; background: white; font-size: 1rem; }
.checkbox-field { flex-direction: row; align-items: center; gap: 10px; margin-top: 10px; }
.roll-action-btn { width: 100%; background: #8a7a4a; color: white; border: none; padding: 12px; border-radius: 4px; font-weight: bold; font-size: 1.05rem; cursor: pointer; transition: 0.2s; margin-top: 10px; }
.roll-action-btn:hover { background: #5d4037; }
.result-box { background: white; border: 1px solid #e2dbbe; border-radius: 6px; padding: 15px; margin-bottom: 15px; }
.result-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; font-size: 0.95rem; }
.result-row small { color: #8a7a4a; font-style: italic; }
.text-muted { opacity: 0.5; font-weight: normal !important; }
.total-score-block { text-align: center; margin-top: 15px; }
.final-sum { font-size: 1.8rem; font-weight: bold; color: #5d4037; }
.final-sum span { color: #b8860b; }
.verdict { font-weight: bold; margin-top: 5px; color: #2e7d32; font-size: 1.1rem; }
.results-actions { display: flex; gap: 10px; }
.reroll-btn, .back-config-btn { flex: 1; padding: 10px; border-radius: 4px; font-size: 0.85rem; cursor: pointer; font-weight: bold; border: 1px solid #dccc94; }
.reroll-btn { background: #5d4037; color: white; }
.back-config-btn { background: white; color: #5d4037; }
</style>