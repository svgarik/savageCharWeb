<script setup>
  import { reactive, onMounted, computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import useFormReset from '@/composables/useFormReset'
  import useConditionTranslator from '@/composables/useConditionTranslator'
  import useSkillsStore from '@/stores/skills';
  import useUserStore from '@/stores/user';

  const props = defineProps({
    initialData: {
      type: Object,
      default: () => null
    }
  });

  const skillsStore = useSkillsStore()
  const skills = computed(() => skillsStore.skills);

  const userStore = useUserStore()
  const { token } = storeToRefs(userStore)

  const emit = defineEmits(['cancel', 'submit']);

  const { resetFields } = useFormReset();

  const { translate, getAvailableParameters } = useConditionTranslator();

  const formData = reactive({
    name: props.initialData?.name || '',
    description: props.initialData?.description || '',
    conditions: props.initialData?.conditions ? [...props.initialData.conditions] : []
  });

  const addCondition = (type) => {
    formData.conditions.push({
      id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Временный ID для ключа
      type: type, // 'triggering' или 'effect'
      parameter: '',
      operand: type === 'triggering' ? '=' : '+',
      value: '',
      targetType: 'self'
    });
  };

  const removeCondition = (index) => {
    formData.conditions.splice(index, 1);
  };

  onMounted(async () => {
    console.log(props.initialData)
    if (props.initialData) {
      formData.name = props.initialData.name;
      formData.description = props.initialData.description;
      formData.type = props.initialData.type;
    }
    await skillsStore.getSkills(token.value);
  });

  const submitForm = () => {
    // Базовая валидация
    if (!formData.name) return;

    const cleanedConditions = formData.conditions.map(cond => {
      const rawCond = { ...cond };
      if (String(rawCond.id).startsWith('temp')) {
        delete rawCond.id;
      }

      return rawCond;
    });

    const payload = {
      ...formData,
      conditions: cleanedConditions,
      ...(props.initialData?.id && { id: props.initialData.id })
    };

    emit('submit', payload);

    if (!props.initialData) {
      resetFields(formData);
    }
  }

</script>

<template>
  <div class="effect-form-card">
    <div class="card-header">
      <h2>{{ initialData ? 'Редактирование эффекта' : 'Новый эффект' }}</h2>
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
        <label>Описание</label>
        <textarea 
          v-model="formData.description" 
          placeholder=""
          rows="5"
        ></textarea>
      </div>

      
      <div class="conditions-editor">
  
        <div class="logic-section">
          <h4 class="section-title">Условия срабатывания</h4>
          
          <template v-for="(cond, index) in formData.conditions" :key="cond.id">
            <div v-if="cond.type === 'triggering'" class="cond-row triggering-row">
              <div class="cond-content">
                
                <div class="cond-top-row">
                  <span class="type-badge triggering">Условие</span>
                  <select v-model="cond.parameter" class="select-param">
                    <option value="" disabled>Параметр</option>
                    <option v-for="(label, key) in getAvailableParameters(skills)" :key="key" :value="key">
                      {{ label }}
                    </option>
                  </select>
                  <select v-model="cond.operand" class="select-op">
                    <option v-for="op in ['>', '<', '=', '>=', '<=']" :key="op" :value="op">{{ op }}</option>
                  </select>
                  <button @click="removeCondition(index)" class="btn-remove" title="Удалить">×</button>
                </div>

                <div class="formula-container">
                  <textarea v-model="cond.value" class="input-formula" placeholder="Значение..." rows="2"></textarea>
                </div>

                <div class="formula-helper">
                  <span class="helper-label">Вставить:</span>
                  <div class="tags-container">
                    <button v-for="(label, key) in getAvailableParameters(skills)" :key="key" type="button" class="tag-btn" @click="cond.value += key">
                      {{ label }}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </template>
          
          <button type="button" class="btn-action-add" @click="addCondition('triggering')">
            + Добавить условие
          </button>
        </div>

        <hr class="section-divider" />

        <div class="logic-section">
          <h4 class="section-title">Модификаторы эффекта</h4>
          
          <template v-for="(cond, index) in formData.conditions" :key="cond.id">
            <div v-if="cond.type === 'effect'" class="cond-row effect-row">
              <div class="cond-content">
                
                <div class="cond-top-row">
                  <span class="type-badge effect">Модиф.</span>
                  <select v-model="cond.parameter" class="select-param">
                    <option value="" disabled>Параметр</option>
                    <option v-for="(label, key) in getAvailableParameters(skills)" :key="key" :value="key">
                      {{ label }}
                    </option>
                  </select>
                  <select v-model="cond.operand" class="select-op">
                    <option v-for="op in ['+', '-', '=']" :key="op" :value="op">{{ op }}</option>
                  </select>
                  <button @click="removeCondition(index)" class="btn-remove" title="Удалить">×</button>
                </div>

                <div class="formula-container">
                  <textarea v-model="cond.value" class="input-formula" placeholder="Формула..." rows="2"></textarea>
                </div>

                <div class="formula-helper">
                  <span class="helper-label">Вставить:</span>
                  <div class="tags-container">
                    <button v-for="(label, key) in getAvailableParameters(skills)" :key="key" type="button" class="tag-btn" @click="cond.value += key">
                      {{ label }}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </template>

          <button type="button" class="btn-action-add" @click="addCondition('effect')">
            + Добавить модификатор
          </button>
        </div>

      </div>


      <div class="form-actions">
        <button type="button" class="btn-cancel" @click="$emit('cancel')">Отмена</button>
        <button type="submit" class="btn-create">{{ initialData ? 'Сохранить изменения' : 'Создать эффект' }}</button>
      </div>
    </form>
  </div>
</template>

<style scoped>
  .effect-form-card {
      background: white;
      border-radius: 8px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
      overflow: hidden;
      width: 100%;
      max-width: 450px;
      top: 20px;
  }

  .card-header {
      background-color: #dccc94;
      padding: 15px 20px;
      text-align: center;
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

  /* --- Карточка условия --- */
  .cond-row {
    display: flex;
    background: #ffffff;
    border: 1px solid #dccc94;
    border-left: 5px solid #dccc94;
    border-radius: 8px;
    padding: 12px 16px;
    margin-bottom: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  }

  .cond-content {
    display: flex;
    flex-direction: column;
    width: 100%;
    gap: 10px; /* Отступ между этажами */
  }

  /* --- 1 ЭТАЖ: Верхний ряд --- */
  .cond-top-row {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
  }

  .type-badge {
    font-size: 0.7rem;
    font-weight: bold;
    padding: 4px 8px;
    border-radius: 4px;
    text-transform: uppercase;
    min-width: 85px;
    text-align: center;
  }

  .type-badge.triggering { background: #e7f3ef; color: #2d6a4f; }
  .type-badge.effect { background: #fff9db; color: #92711c; }

  .select-param, .select-op {
    padding: 8px;
    border: 1px solid #ced4da;
    border-radius: 4px;
    background: #fff;
    font-size: 0.9rem;
    outline: none;
  }

  .select-param { flex: 1; } /* Занимает всё свободное место */
  .select-op { width: 70px; font-weight: bold; text-align: center; }

  .btn-remove {
    background: none;
    border: none;
    color: #adb5bd;
    font-size: 1.6rem;
    cursor: pointer;
    line-height: 1;
    padding: 0 4px;
    margin-left: auto; /* Прижимаем крестик вправо */
  }

  .btn-remove:hover { color: #dc3545; }

  /* --- 2 ЭТАЖ: Формула --- */
  .input-formula {
    width: 100%;
    padding: 10px;
    border: 1px solid #ced4da;
    border-radius: 4px;
    background: #fafafa;
    font-family: 'Consolas', 'Monaco', monospace; /* Моноширинный шрифт для формул */
    font-size: 0.9rem;
    resize: vertical; /* Разрешаем тянуть только вниз */
    box-sizing: border-box;
    min-height: 45px;
  }

  .input-formula:focus {
    border-color: #dccc94;
    background: #fff;
    outline: none;
    box-shadow: 0 0 0 2px rgba(220, 204, 148, 0.2);
  }

  /* --- 3 ЭТАЖ: Теги --- */
  .formula-helper {
    display: flex;
    align-items: center; /* Центрируем по вертикали "Вставить" и кнопки */
    gap: 10px;
    padding-top: 4px;
    border-top: 1px dashed #e9ecef;
  }

  .helper-label {
    font-size: 0.75rem;
    color: #6c757d;
    font-weight: 600;
    white-space: nowrap;
  }

  .tags-container {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  /* СТИЛИ КНОПОК-ТЕГОВ (которые потерялись) */
  .tag-btn {
    background: #f0f0f0;
    border: 1px solid #dcdcdc;
    border-radius: 12px;
    padding: 4px 12px;
    font-size: 0.75rem;
    font-weight: 500;
    cursor: pointer;
    color: #555;
    transition: all 0.2s ease-in-out;
  }

  .tag-btn:hover {
    background: #e8e1c5;
    border-color: #dccc94;
    color: #2c2c2c;
    transform: translateY(-1px);
  }

  /* --- Кнопки ДОБАВИТЬ внизу формы --- */
  .form-actions {
    display: flex;
    gap: 10px;
    margin-top: 10px;
  }

  .btn-action-add {
    margin-right: 10px;
    background: none;
    border: 1px dashed #dccc94;
    cursor: pointer;
    padding: 6px 12px;
  }

  /* --- Разделение на секции --- */
  .logic-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 20px;
  }

  .section-title {
    margin: 0 0 4px 0;
    font-size: 1.1rem;
    color: #4a4a4a;
    border-bottom: 2px solid #f0f0f0;
    padding-bottom: 6px;
  }

  .section-divider {
    border: none;
    border-top: 2px dashed #e0e0e0;
    margin: 10px 0 24px 0;
  }

  /* --- Специфичные цвета для строк --- */
  /* Делаем левую полосу зеленоватой для Условий */
  .triggering-row {
    border-left-color: #81c784; 
  }
  /* Делаем левую полосу желтоватой для Модификаторов */
  .effect-row {
    border-left-color: #ffd54f;
  }

  /* --- Кнопка добавления --- */
  .btn-action-add {
    align-self: flex-start; /* Чтобы кнопка не растягивалась на всю ширину */
    padding: 8px 16px;
    background: #fdfaf3;
    border: 1px dashed #dccc94;
    color: #8a7a4a;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    font-size: 0.85rem;
    transition: all 0.2s;
  }

  .btn-action-add:hover {
    background: #f5eedc;
    color: #2c2c2c;
    border-style: solid;
  }
</style>