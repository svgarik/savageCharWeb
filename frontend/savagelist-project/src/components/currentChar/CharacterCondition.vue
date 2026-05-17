<script setup>
import { computed } from 'vue';
import { useCurrentCharacterStore } from '@/stores/currentCharacter';
import useUserStore from '@/stores/user';
  import { storeToRefs } from 'pinia';

const charStore = useCurrentCharacterStore();
const char = computed(() => charStore.character);

  const userStore = useUserStore()
  const { token } = storeToRefs(userStore)


const updateCondition = (field, delta, maxField) => {
    charStore.updateCondition(field, delta, maxField, token.value)
};

const toggleShaken = () => {
  charStore.updateShaken(token.value)
};
</script>

<template>
  <div class="condition-card" v-if="char">
    <h2>Состояние здоровья</h2>
    <div class="condition-layout">
      
      <div class="condition-block" :class="{ 'has-wounds': char.wounds > 0 }">
        <div class="block-info">
          <span class="block-title">💥 Раны (Wounds)</span>
          <span class="block-counter">{{ char.wounds }} / {{ char.hp }}</span>
        </div>
        <div class="block-actions">
          <button class="btn-heal" @click="updateCondition('wounds', -1, 'hp')">−</button>
          <button class="btn-dmg" @click="updateCondition('wounds', 1, 'hp')">+</button>
        </div>
      </div>

      <div class="condition-block" :class="{ 'has-fatigue': char.fatigue > 0 }">
        <div class="block-info">
          <span class="block-title">💤 Усталость (Fatigue)</span>
          <span class="block-counter">{{ char.fatigue }} / {{ char.maxFatigue }}</span>
        </div>
        <div class="block-actions">
          <button class="btn-heal" @click="updateCondition('fatigue', -1, 'maxFatigue')">−</button>
          <button class="btn-dmg" @click="updateCondition('fatigue', 1, 'maxFatigue')">+</button>
        </div>
      </div>

      <div class="shaken-toggle" :class="{ 'is-shaken': char.isShaken }" @click="toggleShaken">
        <div class="checkbox-custom">
          <span v-if="char.isShaken">⚡</span>
        </div>
        <div class="shaken-text">
          <span class="shaken-title">В шоке (Shaken)</span>
          <small>{{ char.isShaken ? 'Персонаж дезориентирован' : 'Действует нормально' }}</small>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.condition-card {
  background: #fff;
  border: 1px solid #dccc94;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.02);
}

h2 { font-size: 1.1rem; color: #222831; margin-top: 0; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px; }

.condition-layout { display: flex; flex-direction: column; gap: 12px; }

.condition-block {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background: #fdfdfd;
  transition: all 0.3s;
}

/* Цветовая индикация опасности */
.condition-block.has-wounds { background: #fff5f5; border-color: #ffcdd2; }
.condition-block.has-fatigue { background: #fff8e1; border-color: #ffe082; }

.block-info { display: flex; flex-direction: column; gap: 2px; }
.block-title { font-size: 0.9rem; font-weight: 600; color: #222831; }
.block-counter { font-family: 'Courier New', Courier, monospace; font-weight: bold; color: #555; font-size: 1.1rem; }

.block-actions { display: flex; gap: 6px; }
.block-actions button {
  width: 32px;
  height: 32px;
  border: 1px solid #ccc;
  background: #fff;
  font-size: 1.2rem;
  font-weight: bold;
  cursor: pointer;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-heal:hover { background: #e8f5e9; border-color: #81c784; color: #2e7d32; }
.btn-dmg:hover { background: #ffebee; border-color: #e57373; color: #c62828; }

/* Кастомный интерактивный блок "В шоке" */
.shaken-toggle {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  cursor: pointer;
  background: #fff;
  transition: 0.2s;
  user-select: none;
}
.shaken-toggle:hover { background: #fafafa; border-color: #bcaaa4; }
.shaken-toggle.is-shaken { background: #efebe9; border-color: #a1887f; }

.checkbox-custom {
  width: 24px;
  height: 24px;
  border: 2px solid #dccc94;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  font-size: 0.9rem;
}
.is-shaken .checkbox-custom { border-color: #8d6e63; background: #d7ccc8; }

.shaken-text { display: flex; flex-direction: column; }
.shaken-title { font-weight: 600; font-size: 0.9rem; color: #333; }
.is-shaken .shaken-title { color: #5d4037; text-decoration: line-through; }
.shaken-text small { font-size: 0.75rem; color: #888; }
</style>