<script setup>
    import { ref, onMounted, computed } from 'vue';
    import { storeToRefs } from 'pinia';
    import useUserStore from '@/stores/user';
    import EffectDetail from '../effects/EffectDetail.vue';
    import useEffectsStore from '@/stores/effects';

    const props = defineProps({
      item: {
        type: Object,
        required: true
      },
      actionHide: Boolean
    });

    const statusLabels = {
      moving: 'В рюкзаке',
      equipped: 'Экипирован',
      stored: 'В тайнике'
    };

    const emit = defineEmits(['hide', 'edit', 'delete', 'updateStatus', 'updateQuantity']);

    const userStore = useUserStore()
    const { token } = storeToRefs(userStore)
    const effectsStore = useEffectsStore();

    const isEffectsExpanded = ref(false);
    const selectedEffect = ref(null);

    const itemEffects = computed(() => {
      console.log(props.item.effects)
      return (props.item.effects || [])
        .map(id => effectsStore.getEffectById(id))
        .filter(e => e);
    });

    console.log(itemEffects.value, "itemEffects")

    onMounted(async () => {
      if (props.item.effects?.length > 0) {
        await effectsStore.updateEffects(token.value, props.item.effects);
      }
    });

    const openEffect = (effect) => {
      console.log("Клик по эффекту:", effect);
      selectedEffect.value = effect;
    }

    const changeQuantity = (amount) => {
      const newQty = Math.max(0, props.item.quantity + amount);
      if (newQty !== props.item.quantity) {
        emit('updateQuantity', newQty);
      }
    };

    const onStatusChange = (event) => {
      emit('updateStatus', event.target.value);
    };
</script>
    
<template>
  <div class="item-detail-card">
    <div class="card-header">
      <h2>{{ item.name || item.title || 'Без названия' }}</h2>
    </div>

    <div class="card-body">

      <p class="description">{{ item.description || 'Описание отсутствует' }}</p>

      <div class="item-stats-container">
        <div class="item-stat">
          <span class="stat-label">ВЕС:</span>
          <span class="stat-value">{{ item.weight ?? 0 }} кг</span>
        </div>
        <div class="item-stat">
          <span class="stat-label">ЦЕНА:</span>
          <span class="stat-value">{{ item.cost ?? 0 }} зл.</span>
        </div>
      </div>

      <div class="item-management-section">
        
        <div class="management-block">
          <span class="control-label">Количество</span>
          <div class="quantity-picker">
            <button 
              class="qty-btn" 
              @click="changeQuantity(-1)" 
              :disabled="item.quantity <= 0"
            >−</button>
            <span class="qty-value">{{ item.quantity }}</span>
            <button class="qty-btn" @click="changeQuantity(1)">+</button>
          </div>
        </div>

        <div class="management-block">
          <span class="control-label">Размещение</span>
          <select :value="item.status" @change="onStatusChange" class="status-select">
            <option v-for="(label, key) in statusLabels" :key="key" :value="key">
              {{ label }}
            </option>
          </select>
        </div>

      </div>

      <div v-if="item.effects?.length" class="effects-section">
        <div class="effects-header" @click="isEffectsExpanded = !isEffectsExpanded">
          <span>Эффекты ({{ item.effects.length }})</span>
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

      <div v-if="!actionHide" class="detail-actions">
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

  .slide-enter-active, .slide-leave-active { transition: all 0.3s ease; }
  .slide-enter-from, .slide-leave-to { opacity: 0; transform: translateY(-10px); }

  .item-stats-container {
    display: flex;
    justify-content: flex-start;
    gap: 20px;
    margin: 15px 0;
    padding: 10px;
    border: 1px solid #eee;
    border-radius: 8px;
  }

  .item-stat {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .stat-icon {
    font-size: 1.2rem;
    color: #8a7a4a;
  }

  .stat-label {
    font-size: 0.85rem;
    text-transform: uppercase;
    color: #757575;
    letter-spacing: 0.5px;
    font-weight: bold;
  }

  .stat-value {
    font-size: 1rem;
    font-weight: 600;
    color: #2c2c2c;
  }

  .item-management-section {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    margin: 20px 0;
    padding: 12px;
    background-color: #fdfaf4;
    border: 1px solid #eadeb8;
    border-radius: 6px;
  }

  .management-block {
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
  }

  .control-label {
    font-size: 0.75rem;
    text-transform: uppercase;
    color: #7d6e40;
    font-weight: bold;
    letter-spacing: 0.5px;
  }

  .quantity-picker {
    display: flex;
    align-items: center;
    background: white;
    border: 1px solid #dccc94;
    border-radius: 4px;
    height: 36px;
    overflow: hidden;
  }

  .qty-btn {
    width: 32px;
    height: 100%;
    background: transparent;
    border: none;
    cursor: pointer;
    font-size: 1.1rem;
    font-weight: bold;
    color: #8a7a4a;
    transition: background 0.2s;
  }

  .qty-btn:hover:not(:disabled) {
    background: #f5eedc;
  }

  .qty-btn:disabled {
    color: #ccc;
    cursor: not-allowed;
  }

  .qty-value {
    flex: 1;
    text-align: center;
    font-weight: bold;
    font-size: 0.95rem;
    color: #2c2c2c;
  }

  .status-select {
    height: 36px;
    padding: 0 10px;
    border: 1px solid #dccc94;
    border-radius: 4px;
    background: white;
    color: #2c2c2c;
    font-size: 0.9rem;
    font-family: inherit;
    cursor: pointer;
    outline: none;
  }

  .status-select:focus {
    border-color: #8a7a4a;
    box-shadow: 0 0 4px rgba(220, 204, 148, 0.5);
  }
</style>