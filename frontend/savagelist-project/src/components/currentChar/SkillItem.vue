<script setup>
  import { onMounted, computed, ref, watch } from 'vue';
  const props = defineProps({
    name: String,
    level: Number,
    bonus: Number,
    isSelected: Boolean,
    isAttribute: Boolean
  });

  const emit = defineEmits(['select', 'delete', 'updateLevel', 'incBonus', 'decBonus']);

    const effectiveDie = computed(() => {
      if (props.level < 4) return 4;
      if (props.level > 12) return 12;
      // Если значение нечетное (например 5), откатываем к четному (4)
      return props.level % 2 !== 0 ? props.level - 1 : props.level;
    });

    // Дополнительный бонус, вытекающий из уровня (для уровней <4 и >12)
    const levelDerivedBonus = computed(() => {
      if (props.level < 4) {
        return Math.floor((props.level - 4) / 2); // d4-1, d4-2
      } else if (props.level > 12) {
        return Math.floor((props.level - 12) / 2); // d12+1, d12+2
      }
      return 0;
    });

    // Итоговый бонус для отображения (базовый + тот, что от уровня)
    const totalDisplayBonus = computed(() => {
      return props.bonus + levelDerivedBonus.value;
    });

    const handleLevelChange = (event) => {
      emit('updateLevel', Number(event.target.value));
    };
</script>

<template>
  <div 
    class="skill-item" 
    :class="{ 
      'is-selected': isSelected, 
      'attribute-style': isAttribute
    }" 
    @click="isAttribute ? null : emit('select')"
  >
    <div class="skill-item__main">
      <span class="skill-item__name">
        <span v-if="isAttribute" class="attr-icon">◈</span>
        {{ name }}
      </span>
    </div>

    <div class="skill-item__controls" @click.stop>
      <div class="control-group">
        <small>Кость</small>
        <select 
          :value="effectiveDie" 
          @change="handleLevelChange"
          class="dice-select"
        >
          <option :value="4">d4</option>
          <option :value="6">d6</option>
          <option :value="8">d8</option>
          <option :value="10">d10</option>
          <option :value="12">d12</option>
        </select>
      </div>

      <div class="control-group">
        <small>Бонус</small>
        <div class="bonus-controls">
          <button class="btn-minus" @click="emit('decBonus')">−</button>
          <span 
            class="bonus-value" 
            :class="{ 'is-positive': totalDisplayBonus > 0, 'is-negative': totalDisplayBonus < 0 }"
          >
            {{ totalDisplayBonus > 0 ? '+' + totalDisplayBonus : totalDisplayBonus }}
          </span>
          <button class="btn-plus" @click="emit('incBonus')">+</button>
        </div>
      </div>

      <button 
        v-if="!isAttribute"
        class="delete-row-btn" 
        @click.stop="emit('delete')"
        title="Удалить персонажа"
      >
        🗑️
      </button>

    </div>
  </div>
</template>

<style scoped>
.skill-item {
  padding: 10px 15px;
  border-bottom: 1px solid #e0e0e0;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: white;
  min-height: 60px;
}

.skill-item:hover {
  background-color: rgba(212, 193, 131, 0.08);
}

.skill-item.is-selected {
  border-left: 4px solid #dccc94;
  background-color: rgba(212, 193, 131, 0.04);
}

.skill-item__name {
  color: #222831;
  font-weight: 600;
  font-size: 1rem;
}

.skill-item__controls {
  display: flex;
  gap: 20px;
  align-items: center;
}

.control-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.control-group small {
  font-size: 0.65rem;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Стилизация Select */
.dice-select {
  padding: 4px 8px;
  border: 1px solid #dccc94;
  border-radius: 4px;
  background: #fff;
  font-family: "Courier New", Courier, monospace;
  font-weight: bold;
  color: #1e2329;
  cursor: pointer;
  outline: none;
}

.dice-select:focus {
  box-shadow: 0 0 4px rgba(220, 204, 148, 0.5);
}

/* Стилизация Бонуса */
.bonus-controls {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 4px;
  border: 1px solid #ddd;
  overflow: hidden;
}

.bonus-value {
  min-width: 35px;
  text-align: center;
  font-weight: bold;
  font-family: "Courier New", Courier, monospace;
  font-size: 0.9rem;
  padding: 0 5px;
}

.is-positive { color: #2e7d32; }
.is-negative { color: #c62828; }

.bonus-controls button {
  width: 28px;
  height: 28px;
  border: none;
  background: #fff;
  cursor: pointer;
  font-weight: bold;
  font-size: 1.1rem;
  transition: 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-minus { border-right: 1px solid #ddd !important; }
.btn-plus { border-left: 1px solid #ddd !important; }

.bonus-controls button:hover {
  background-color: #dccc94;
  color: white;
}

.attribute-style {
  background-color: #f9f4e8 !important; /* Цвет старого пергамента */
  border-bottom: 2px solid #dccc94 !important;
  cursor: default; /* Аттрибут — это заголовок, его не обязательно "выбирать" */
  min-height: 70px;
}

.attribute-style .skill-item__name {
  font-weight: 800;
  font-size: 1.1rem;
  color: #4a3728;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.attr-icon {
  color: #dccc94;
  margin-right: 8px;
}

/* Тень для отделения группы */
.attribute-style {
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  position: sticky; /* Чтобы заголовок "прилипал" при прокрутке длинного списка навыков */
  top: 0;
  z-index: 10;
}

.delete-row-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  opacity: 0.4;
  transition: all 0.2s;
  padding: 10px;
}

.delete-row-btn:hover {
  opacity: 1;
  transform: scale(1.2);
  filter: drop-shadow(0 0 5px rgba(255,0,0,0.2));
}
</style>