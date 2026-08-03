<script setup>
  import { computed } from 'vue';
  import { useCurrentCharacterStore } from '@/stores/currentCharacter';
  import useUserStore from '@/stores/user';
  import { storeToRefs } from 'pinia';
  import useSkillsStore from '@/stores/skills';

  import useGraphsStore from '@/stores/graphs';

  const graphsStore = useGraphsStore();

  const getModValue = (graphKey, baseValue) => {
    const stat = graphsStore.getStat(charStore.character?.id, graphKey);
    return stat ? stat.value : baseValue;
  };

  const getModEffects = (graphKey) => {
    return graphsStore.getStat(charStore.character?.id, graphKey)?.effects || [];
  };

  const charStore = useCurrentCharacterStore();
  const char = computed(() => charStore.character);


  const userStore = useUserStore()
  const { token } = storeToRefs(userStore)

  const skillsStore = useSkillsStore();

  // Вычисление и форматирование кости Бега (Run)
  const formattedRun = computed(() => {
    const rawRun = getModValue('attribute.run', char.value?.run || 0);

    if (rawRun < 4) {
      const bonus = Math.floor((rawRun - 4) / 2);
      return `d4${bonus < 0 ? bonus : ''}`;
    }
    if (rawRun > 12) {
      const bonus = Math.floor((rawRun - 12) / 2);
      return `d12+${bonus}`;
    }
    return `d${rawRun}`
  });

  // Итоговая Защита (Parry): 2 + (Драка / 2) + Прибавка из БД
  const displayParry = computed(() => {

    const graphParry = getModValue('attribute.parry', null);

    if (!char.value) return 2;

    const globalFightingSkills = skillsStore.skills?.filter(s =>
      s.name?.toLowerCase() === 'драка'
    ) || [];
    const fightingIds = globalFightingSkills.map(s => s.id);

    // 2. Фильтруем навыки персонажа, сверяясь по skillId
    const fightingSkills = char.value.skills?.filter(s =>
      fightingIds.includes(s.skillId)
    ) || [];

    // Считаем чистый вклад от самого навыка в Защиту
    const maxFightingContribution = fightingSkills.length > 0
      ? Math.max(...fightingSkills.map(s => {
          const dieValue = s.value || s.level || 0;
          const bonusValue = s.bonus || s.modifier || 0;

          return Math.floor(dieValue / 2) + Math.floor(bonusValue / 2);
        }))
      : 0;

    // Итоговое значение: База (2) + Вклад навыка + Глобальный модификатор персонажа из БД
    return 2 + maxFightingContribution + (graphParry || 0);
  });

  // Итоговая стойкость: Сумма (Броня)
  const displayToughness = computed(() => {
    if (!char.value) return '0 (0)';

    const vigor = getModValue('attribute.vigor.value', char.value.vigor || 4);
    const vigorBonus = getModValue('attribute.vigor.bonus', char.value.vigorBonus || 0);


    // Базовая стойкость: 2 + половина кости Выносливости
    const baseToughness = 2 + Math.floor(vigor / 2) + Math.floor(vigorBonus / 2);

    const dbBonus = getModValue('attribute.toughness.value', char.value.toughness || 0);
    const armor = getModValue('attribute.armor', char.value.armor || 0);

    const totalToughness = baseToughness + dbBonus + armor;
    return `${totalToughness} (${armor})`;
  });

  // Методы прямого изменения базовых значений в сторе
  const updateValue = async (field, delta) => {
      await charStore.updateValue(field, delta, token.value)

      const newValue = char.value?.[field]

      const changerKey = `attribute.${field}`;
      console.log(`Secondary stat ${changerKey} updated to ${newValue}. Recalculating...`);

      await graphsStore.recalculateGraph(char.value.id, changerKey, newValue, token.value);
  };
</script>

<template>
  <div class="secondary-stats-card" v-if="char">
    <h2>Вторичные характеристики</h2>
    <div class="stats-grid">

      <div class="stat-box">
        <span class="stat-label">Размер (Size)</span>
        <div class="stat-value-container">
          <!-- Только отображение, без кнопок -->
          <span class="stat-number">{{ getModValue('attribute.size', char.size || 0) }}</span>
        </div>
        <small v-if="getModEffects('attribute.size').length" style="font-size: 0.65rem; color: #8a7a4a; text-align: center; margin-top: 4px;">
          База: {{ char.size }} ({{ getModEffects('attribute.size').join(', ') }})
        </small>
      </div>

      <div class="stat-box">
        <span class="stat-label">Шаг (Pace)</span>
        <div class="stat-value-container">
          <button @click="updateValue('pace', -1)">−</button>
          <span class="stat-number">{{ getModValue('attribute.pace', char.pace) }}</span>
          <button @click="updateValue('pace', 1)">+</button>
        </div>
        <small v-if="getModEffects('attribute.pace').length" style="font-size: 0.65rem; color: #8a7a4a; text-align: center; margin-top: 4px;">
          База: {{ char.pace }} ({{ getModEffects('attribute.pace').join(', ') }})
        </small>
      </div>

      <div class="stat-box">
        <span class="stat-label">Бег (Run)</span>
        <div class="stat-value-container">
          <button @click="updateValue('run', -2)">−</button>
          <span class="stat-number die-font">{{ formattedRun }}</span>
          <button @click="updateValue('run', 2)">+</button>
        </div>
      </div>

      <div class="stat-box">
        <span class="stat-label">Защита (Parry)</span>
        <div class="stat-value-container">
          <button @click="updateValue('parry', -1)">−</button>
          <span class="stat-number">{{ displayParry }}</span>
          <button @click="updateValue('parry', 1)">+</button>
        </div>
      </div>

      <div class="stat-box toughness-box">
        <span class="stat-label">Стойкость (Armor)</span>
        <div class="stat-value-container">
          <span class="stat-number">{{ displayToughness }}</span>
        </div>

        <div class="sub-controls">
          <div class="sub-control-item">
            <small>База</small>
            <div class="mini-btns">
              <button @click="updateValue('toughness', -1)">-</button>
              <button @click="updateValue('toughness', 1)">+</button>
            </div>
          </div>
          <div class="sub-control-item">
            <small>Броня</small>
            <div class="mini-btns">
              <button @click="updateValue('armor', -1)">-</button>
              <button @click="updateValue('armor', 1)">+</button>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
    .secondary-stats-card {
    background: #fff;
    border: 1px solid #dccc94;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 4px 10px rgba(0,0,0,0.02);
    width: 100%;
    max-width: 650px; /* Ограничиваем общую ширину для аккуратного вида */
    box-sizing: border-box;
    }

    h2 {
    font-size: 1.1rem;
    color: #222831;
    margin-top: 0;
    margin-bottom: 15px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    }

    /* Сетка: 5 абсолютно равные колонки, растягивающиеся по высоте самого высокого элемента */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 12px;
      align-items: stretch;
    }
    .stat-box {
    border: 1px solid #e0e0e0;
    border-radius: 6px;
    padding: 12px 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start; /* Элементы идут сверху вниз */
    background: #fdfdfd;
    box-sizing: border-box;
    }

    .stat-label {
    font-size: 0.75rem;
    color: #777;
    font-weight: 600;
    text-align: center;
    margin-bottom: 10px;
    height: 25px;
    display: flex;
    align-items: center;
    }

    .stat-value-container {
    display: flex;
    align-items: center;
    gap: 6px;
    justify-content: center;
    width: 100%;
    }

    .stat-number {
    font-size: 1.25rem;
    font-weight: bold;
    color: #1e2329;
    text-align: center;
    white-space: nowrap; /* Запрещаем перенос кости Бега и Стойкости */
    }

    .die-font {
    font-family: 'Courier New', Courier, monospace;
    color: #8a7a4a;
    }

    button {
    width: 22px;
    height: 22px;
    border: 1px solid #dccc94;
    background: #fff;
    border-radius: 4px;
    cursor: pointer;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: 0.2s;
    flex-shrink: 0; /* Кнопки не должны сжиматься */
    }
    button:hover { background: #dccc94; color: #fff; }

    /* Нижняя панелька Стойкости */
    .sub-controls {
    display: flex;
    gap: 10px;
    margin-top: auto; /* Выталкивает контролы в самый низ плашки, выравнивая по сетке */
    border-top: 1px solid #eee;
    padding-top: 8px;
    width: 100%;
    justify-content: center;
    }

    .sub-control-item { display: flex; flex-direction: column; align-items: center; gap: 4px; }
    .sub-control-item small { font-size: 0.65rem; color: #999; }
    .mini-btns { display: flex; gap: 4px; }
    .mini-btns button { width: 18px; height: 18px; font-size: 0.75rem; }
</style>
