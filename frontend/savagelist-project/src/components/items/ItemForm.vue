<script setup>
  import { reactive, onMounted, computed, ref, effect } from 'vue';
  import { storeToRefs } from 'pinia';
  import useFormReset from '@/composables/useFormReset'
  import EffectDetail from '../effects/EffectDetail.vue';
  import useEffectsStore from '@/stores/effects';
  import EntitySelector from '../EntitySelector.vue';
  import useItemsStore from '@/stores/items';
  import useUserStore from '@/stores/user';

  const props = defineProps({
    initialData: {
      type: Object,
      default: () => null
    }
  });

  const effectsStore = useEffectsStore();
  const itemsStore = useItemsStore();
  const userStore = useUserStore()
  const { token } = storeToRefs(userStore)

  const isEffectsExpanded = ref(false);
  const selectedEffect = ref(null);

  const emit = defineEmits(['cancel', 'submit']);

  const { resetFields } = useFormReset();

  const formData = reactive({
    name: '',
    description: '',
    type: '',
    effects: [],
    cost: 0,
    weight: 0,
  })

  onMounted(() => {
    console.log(props.initialData)
    if (props.initialData) {
      formData.name = props.initialData.name;
      formData.description = props.initialData.description;
      formData.type = props.initialData.type;
      formData.effects = [...props.initialData.effects]
      formData.cost = props.initialData?.cost ?? 0
      formData.weight = props.initialData?.weight ?? 0
    }
  });

  const submitForm = () => {
    if (!formData.name || !formData.type) return;
    
    const payload = props.initialData 
      ? { ...formData, id: props.initialData.id } 
      : { ...formData };

    emit('submit', payload);
    
    if (!props.initialData) resetFields(formData);
  };

  const handleDeleteEffect = (effectId) => {
    const index = formData.effects.indexOf(effectId);
    if (index !== -1) {
      formData.effects.splice(index, 1);
    }
  };

  const itemEffects = computed(() => {
    return formData.effects
      .map(id => effectsStore.getEffectById(id))
      .filter(e => e);
  });

  const openEffect = (effect) => {
    console.log("Клик по эффекту:", effect);
    selectedEffect.value = effect; // Сразу открываем модалку, которую мы верстали
  }

  const addEffect = (effect) => {
    formData.effects.push(effect.id);
  };
</script>

<template>
  <div class="item-form-card">
    <div class="card-header">
      <h2>{{ initialData ? 'Редактирование предмета' : 'Новый предмет' }}</h2>
    </div>
    
    <form @submit.prevent="submitForm" class="form-body">
      <div class="form-group">
        <label>Название</label>
        <input 
          v-model="formData.name" 
          type="text" 
          placeholder="Наименование" 
          required 
          autofocus
        />
      </div>

      <div class="form-group">
        <label>Тип</label>
        <select v-model="formData.type" required>
          <option value="" disabled selected>Выберите тип</option>
          <option value="weapon">Оружие</option>
          <option value="armor">Броня</option>
          <option value="equipment">Снаряжение</option>
        </select>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>Цена</label>
          <input 
            v-model.number="formData.cost" 
            type="number" 
            min="0" 
            step="0.01" 
            placeholder="0" 
          />
        </div>

        <div class="form-group">
          <label>Вес</label>
          <input 
            v-model.number="formData.weight" 
            type="number" 
            min="0" 
            step="0.01" 
            placeholder="0" 
          />
        </div>
      </div>
            
      <div class="form-group">
        <label>Описание</label>
        <textarea 
          v-model="formData.description" 
          placeholder=""
          rows="5"
        ></textarea>
      </div>

      <div v-if="formData.effects?.length" class="effects-section">
        <div class="effects-header" @click="isEffectsExpanded = !isEffectsExpanded">
          <span>Эффекты ({{ formData.effects.length }})</span>
          <span class="arrow">{{ isEffectsExpanded ? '▼' : '▶' }}</span>
        </div>

        <transition name="slide">
          <ul v-if="isEffectsExpanded" class="effects-list">
            <li v-for="effect in itemEffects" :key="effect.id" class="effect-item">
              <span class="effect-name" @click="openEffect(effect)">
                {{ effect.name }}
              </span>
              <button
                type="button"
                class="btn-delete-small" 
                @click.stop="handleDeleteEffect(effect.id)"
                title="Удалить эффект"
              >
                ×
              </button>
            </li>
          </ul>
        </transition>
      </div>

      <EntitySelector 
        :items="effectsStore.effects" 
        :already-selected-ids="formData.effects"
        label="+ Добавить эффект"
        placeholder="Поиск эффекта по названию..."
        @select="addEffect"
      />

      <div class="form-actions">
        <button type="button" class="btn-cancel" @click="$emit('cancel')">Отмена</button>
        <button type="submit" class="btn-create">{{ initialData ? 'Сохранить изменения' : 'Создать предмет' }}</button>
      </div>
    </form>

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
  .item-form-card {
      background: white;
      border-radius: 8px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
      overflow: visible;
      border-radius: 8px;
      width: 100%;
      max-width: 450px;
      top: 20px;
  }

  .card-header {
      background-color: #dccc94;
      padding: 15px 20px;
      text-align: center;
      border-radius: 8px 8px 0 0;
  }

  .card-header h2 {
      margin: 0;
      color: #2c2c2c;
      font-family: "Times New Roman", Times, serif;
      font-size: 1.3rem;
  }

  .form-body {
      padding: 25px;
  }

  .form-group {
      margin-bottom: 20px;
      text-align: left;
  }

  .form-group label {
      display: block;
      margin-bottom: 8px;
      font-size: 0.9rem;
      font-weight: 500;
      color: #333;
  }

  .form-group input,
  .form-group textarea,
  .form-group select {
      width: 100%;
      padding: 12px 15px;
      border: 1px solid #e0e0e0;
      border-radius: 6px;
      font-size: 1rem;
      font-family: inherit;
      box-sizing: border-box;
      transition: border-color 0.3s ease;
      background-color: #fff;
  }

  .form-group input:focus,
  .form-group textarea:focus,
  .form-group select:focus {
      outline: none;
      border-color: #dccc94;
  }

  ::placeholder {
      color: #bcbcbc;
      font-weight: 300;
  }

  .form-actions {
      display: flex;
      gap: 15px;
      margin-top: 25px;
  }

  .btn-create {
      flex: 2;
      background: #dccc94;
      border: none;
      color: #2c2c2c;
      padding: 14px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      font-size: 1rem;
      transition: background 0.2s;
  }

  .btn-create:hover {
      background: #cbb87a;
  }

  .btn-cancel {
      flex: 1;
      background: transparent;
      border: 1px solid #e0e0e0;
      color: #757575;
      padding: 14px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s;
  }
  .btn-cancel:hover {
      background: #f9f9f9;
      color: #333;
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

  .form-row {
    display: flex;
    gap: 15px; /* Расстояние между колонками */
  }

  .form-row .form-group {
    flex: 1; /* Поля будут одинаковой ширины */
  }

  /* На мобилках лучше вернуть их в один столбец */
  @media (max-width: 400px) {
    .form-row {
      flex-direction: column;
      gap: 0;
    }
  }
</style>