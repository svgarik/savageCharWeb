<script setup>
    import { ref, onMounted, computed } from 'vue';
    import { storeToRefs } from 'pinia';
    import useUserStore from '@/stores/user';
    import EffectDetail from '../effects/EffectDetail.vue';
    import useEffectsStore from '@/stores/effects';

    const props = defineProps({
      id: Number,
      title: String,
      description: String,
      effectIds: Array,
      weight: Number,
      cost: Number
    });

    const emit = defineEmits(['hide', 'edit', 'delete']);

    const userStore = useUserStore()
    const { token } = storeToRefs(userStore)
    const effectsStore = useEffectsStore();

    const isEffectsExpanded = ref(false);
    const selectedEffect = ref(null);

    const itemEffects = computed(() => {
      return props.effectIds
        .map(id => effectsStore.getEffectById(id))
        .filter(e => e);
    });

    console.log(itemEffects.value, "itemEffects")

    onMounted(async () => {
      if (props.effectIds?.length > 0) {
        await effectsStore.updateEffects(token.value, props.effectIds);
      }
    });

    const openEffect = (effect) => {
      console.log("Клик по эффекту:", effect);
      selectedEffect.value = effect; // Сразу открываем модалку, которую мы верстали
    }
</script>
    
<template>
  <div class="item-detail-card">
    <div class="card-header">
      <h2>{{ title }}</h2>
    </div>

    <div class="card-body">

      <p class="description">{{ description }}</p>

      <div class="item-stats-container">
        <div class="item-stat">
          <span class="stat-label">ВЕС:</span>
          <span class="stat-value">{{ weight ?? 0 }} кг</span>
        </div>
        <div class="item-stat">
          <span class="stat-label">ЦЕНА:</span>
          <span class="stat-value">{{ cost ?? 0 }} зл.</span>
        </div>
      </div>

      <div v-if="effectIds?.length" class="effects-section">
        <div class="effects-header" @click="isEffectsExpanded = !isEffectsExpanded">
          <span>Эффекты ({{ effectIds.length }})</span>
          <span class="arrow">{{ isEffectsExpanded ? '▼' : '▶' }}</span>
        </div>

        <transition name="slide">
          <ul v-if="isEffectsExpanded" class="effects-list">
            <li v-for="effect in itemEffects" :key="effect.id" class="effect-item">
              <span class="effect-name" @click="openEffect(effect)">
                {{ effect.name }}
              </span>
            </li>
          </ul>
        </transition>
      </div>

      <div class="detail-actions">
        <button class="btn-edit" @click="$emit('edit')">Редактировать</button>
        <button class="btn-delete" @click="$emit('delete')">Удалить</button>
      </div>
    </div>

    <button class="hide-btn" @click="$emit('hide')">Скрыть</button>

    <Teleport to="body">
      <div v-if="selectedEffect" class="modal-overlay" @click.self="selectedEffect = null">
        <div class="modal-content">
          <EffectDetail 
            v-bind="selectedEffect" 
            @hide="selectedEffect = null"
            :actionHide="true"
          />
        </div>
      </div>
    </Teleport>
  </div>
</template>
    
<style scoped>
  .detail-actions {
      display: flex;
      gap: 10px;
      margin-bottom: 15px;
  }
  .btn-edit, .btn-delete {
      flex: 1;
      padding: 8px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.85rem;
      border: 1px solid #dccc94;
      background: transparent;
  }
  .btn-delete:hover { border-color: #e57373; color: #e57373; }
  .btn-edit:hover { background: #fdfaf0; }
  
  .item-detail-card {
    background: white;
    border-radius: 6px; 
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    position: sticky;
    top: 20px;
    padding: 0; 
    overflow: hidden;
    border: none;
  }

  .card-header {
    background-color: #dccc94;
    padding: 15px 20px;
    text-align: center;
    border-bottom: 1px solid #cfc08a;
  }


  h2 {
    margin: 0;
    color: #2c2c2c;
    font-family: "Times New Roman", Times, serif;
    font-size: 1.2rem;
    font-weight: bold;
  }

  .card-body {
    padding: 25px;
  }

  .description {
    line-height: 1.6;
    color: #333;
    margin-bottom: 25px;
    margin-top: 0;
  }

  .hide-btn {
    background: #dccc94;
    border: none;
    color: #2c2c2c;
    padding: 12px 20px;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    width: 100%;
    transition: background 0.2s;
    font-family: inherit;
  }

  .hide-btn:hover {
    background: #cbb87a;
  }
  
  /* Стили карточки черты */
  .item-detail-card {
    background: #fff;
    border: 1px solid #dccc94;
    border-radius: 8px;
    position: relative;
    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  }

  .effects-section {
    margin: 15px 0;
    border-top: 1px solid #eee;
    padding-top: 10px;
  }

  .effects-header {
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    font-weight: bold;
    color: #8a7a4a;
    font-size: 0.9rem;
    padding: 5px;
    background: #fdfaf3;
    border-radius: 4px;
  }

  .effects-list {
    list-style: none;
    padding: 5px 0;
    margin: 0;
  }

  .effect-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 10px;
    border-bottom: 1px dashed #eee;
    transition: background 0.2s;
  }

  .effect-item:hover {
    background: #f9f9f9;
  }

  .effect-name {
    cursor: pointer;
    text-decoration: underline;
    color: #2c3e50;
    flex: 1;
  }

  .effect-name:hover {
    color: #dccc94;
  }

  .btn-delete-small {
    background: none;
    border: none;
    color: #ffab91;
    font-size: 1.2rem;
    cursor: pointer;
    padding: 0 5px;
  }

  .btn-delete-small:hover {
    color: #e57373;
  }

  /* Стили модалки */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0,0,0,0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
  }

  .modal-content {
    max-width: 500px;
    width: 90%;
    animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }

  @keyframes popIn {
    from { transform: scale(0.8); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }

  /* Анимация раскрытия списка */
  .slide-enter-active, .slide-leave-active { transition: all 0.3s ease; }
  .slide-enter-from, .slide-leave-to { opacity: 0; transform: translateY(-10px); }

  .item-stats-container {
    display: flex;
    justify-content: flex-start; /* Прижимаем влево, но с gap */
    gap: 20px; /* Расстояние между ВЕСОМ и ЦЕНОЙ */
    margin: 15px 0;
    padding: 10px;
    background-color: transparent; /* Бледная серая заливка ИСЧЕЗЛА */
    border-radius: 8px;
    /* Опционально: можно добавить очень тонкую рамку или легкий пергаментный фон */
    /* background-color: #f9f7f0; */ /* Легкий оттенок пергамента */
    border: 1px solid #eee; /* Тонкая рамка */
  }

  .item-stat {
    display: flex;
    align-items: center; /* Центрируем иконку, лейбл и значение */
    gap: 5px; /* Расстояние внутри элемента (иконка-текст) */
  }

  .stat-icon {
    font-size: 1.2rem; /* Иконка чуть больше текста */
    color: #8a7a4a; /* Коричневый, как у заголовка */
  }

  .stat-label {
    font-size: 0.85rem;
    text-transform: uppercase;
    color: #757575; /* Приглушенный для лейблов */
    letter-spacing: 0.5px;
    font-weight: bold;
  }

  .stat-value {
    font-size: 1rem;
    font-weight: 600;
    color: #2c2c2c; /* Темный и контрастный для значений */
  }
</style>