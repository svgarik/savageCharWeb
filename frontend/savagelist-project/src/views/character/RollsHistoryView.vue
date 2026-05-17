<script setup>
import { onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useCurrentCharacterStore } from '@/stores/currentCharacter';
import useUserStore from '@/stores/user';
import useRollsStore from '@/stores/rolls'; // Предполагаем такое имя файла стора бросков
import BaseLayout from '@/layouts/BaseLayout.vue';

const router = useRouter();
const charStore = useCurrentCharacterStore();
const userStore = useUserStore();
const rollsStore = useRollsStore();

const { token } = storeToRefs(userStore);
const { rolls } = storeToRefs(rollsStore);
const char = computed(() => charStore.character);

// При входе на страницу отправляем GET-запрос к API
onMounted(async () => {
  if (char.value?.id && token.value) {
    // В сторе параметр называется chatId, но передаем туда ID персонажа/чата
    await rollsStore.getRolls(token.value, char.value.id);
  }
});

// Форматирование даты в читаемый вид
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Вычисление вердикта для истории (аналогично модалке)
const getRollVerdict = (dice, wild) => {
  const finalDie = Math.max(dice, wild || 0);
  if (finalDie >= 4) {
    const raises = Math.floor((finalDie - 4) / 4);
    return raises > 0 ? `Успех Подъёмов: ${raises}` : 'Успех';
  }
  return 'Провал';
};

const goBack = () => {
  router.back();
};
</script>

<template>
  <BaseLayout>
    <div class="history-page">
      <button @click="goBack" class="back-btn">← Назад к персонажу</button>

      <div class="history-header">
        <h1>📜 История бросков</h1>
        <p class="subtitle">Последние 50 действий персонажа <strong>{{ char?.name }}</strong></p>
      </div>

      <div v-if="!rolls || rolls.length === 0" class="empty-state">
        <p>История пуста. Время бросить пару костей! 🎲</p>
      </div>

      <div v-else class="rolls-list">
        <div 
          v-for="item in rolls" 
          :key="item.id" 
          class="roll-card"
          :class="{ 'is-success': Math.max(item.roll.diceResult, item.roll.WildDiceResult || 0) >= 4 }"
        >
          <div class="roll-meta">
            <span class="roll-date">{{ formatDate(item.createDate) }}</span>
            <span class="roll-ability">{{ item.roll.ability }}</span>
          </div>

          <div class="roll-values">
            <div class="dice-badge">
              <span>Кость:</span>
              <strong>{{ item.roll.diceResult }}</strong>
            </div>
            
            <div v-if="item.roll.WildDiceResult" class="dice-badge wild">
              <span>Дикая:</span>
              <strong>{{ item.roll.WildDiceResult }}</strong>
            </div>

            <div class="total-badge">
              <span>Итог:</span>
              <strong>{{ Math.max(item.roll.diceResult, item.roll.WildDiceResult || 0) }}</strong>
            </div>
          </div>

          <div class="roll-verdict">
            {{ getRollVerdict(item.roll.diceResult, item.roll.WildDiceResult) }}
          </div>
        </div>
      </div>
    </div>
  </BaseLayout>
</template>

<style scoped>
.history-page { max-width: 800px; margin: 0 auto; padding: 20px; }
.history-header { margin-bottom: 25px; text-align: center; }
.subtitle { color: #666; margin-top: 5px; }

.back-btn {
  background: none; border: none; color: #666; cursor: pointer;
  font-size: 0.9rem; padding: 5px 0; transition: 0.2s; margin-bottom: 15px;
}
.back-btn:hover { color: #5d4037; }

.empty-state {
  text-align: center; padding: 40px; background: #fffdf5;
  border: 1px dashed #dccc94; border-radius: 8px; color: #8a7a4a;
}

.rolls-list { display: flex; flex-direction: column; gap: 12px; }

.roll-card {
  display: flex; align-items: center; justify-content: space-between;
  padding: 15px 20px; background: white; border-radius: 6px;
  border-left: 5px solid #d32f2f; box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  gap: 15px; flex-wrap: wrap;
}
.roll-card.is-success { border-left-color: #2e7d32; }

.roll-meta { display: flex; flex-direction: column; min-width: 140px; }
.roll-date { font-size: 0.75rem; color: #999; }
.roll-ability { font-weight: bold; color: #5d4037; font-size: 1.1rem; margin-top: 2px; }

.roll-values { display: flex; gap: 15px; align-items: center; }
.dice-badge {
  background: #f5f5f5; padding: 4px 8px; border-radius: 4px; font-size: 0.85rem;
}
.dice-badge.wild { background: #fdfaf0; border: 1px solid #dccc94; color: #8a7a4a; }
.total-badge {
  background: #5d4037; color: white; padding: 6px 10px; border-radius: 4px; font-size: 0.9rem;
}

.roll-verdict {
  font-weight: bold; font-size: 0.95rem; min-width: 120px; text-align: right;
  color: #d32f2f;
}
.is-success .roll-verdict { color: #2e7d32; }

@media (max-width: 600px) {
  .roll-card { flex-direction: column; align-items: flex-start; gap: 10px; }
  .roll-verdict { text-align: left; min-width: auto; }
}
</style>