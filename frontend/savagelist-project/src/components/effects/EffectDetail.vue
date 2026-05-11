<script setup>
  import { computed } from 'vue';
  import useConditionTranslator from '@/composables/useConditionTranslator'

    const props = defineProps({
      id: Number,
      title: String,
      description: String,
      conditions: {
        type: Array,
        default: () => []
      },
      actionHide: Boolean
    });

    defineEmits(['hide', 'edit', 'delete']);

    const { formatCondition } = useConditionTranslator();

    const groupedConditions = computed(() => {
      return {
        triggering: props.conditions.filter(c => c.type === 'triggering'),
        effect: props.conditions.filter(c => c.type === 'effect')
      };
    });

    console.log(props.conditions, "groupedConditions", props.actionHide)
</script>
    
<template>
    <div class="effect-detail-card">
        <div class="card-header">
            <h2>{{ title }}</h2>
        </div>
        
        <div class="card-body">
            <p class="description">
              {{ description }}
            </p>

            <div class="conditions-section">
              <div v-if="groupedConditions.triggering.length" class="cond-group">
                <h4 class="cond-title">Условия</h4>
                <ul class="cond-list">
                  <li v-for="c in groupedConditions.triggering" :key="c.id">
                    {{ formatCondition(c) }}
                  </li>
                </ul>
              </div>

              <div v-if="groupedConditions.effect.length" class="cond-group">
                <h4 class="cond-title">Модификаторы</h4>
                <ul class="cond-list modifier">
                  <li v-for="c in groupedConditions.effect" :key="c.id">
                    {{ formatCondition(c) }}
                  </li>
                </ul>
              </div>
            </div>

            <div v-if="!actionHide" class="detail-actions">
              <button class="btn-edit" @click="$emit('edit')">Редактировать</button>
              <button class="btn-delete" @click="$emit('delete')">Удалить</button>
            </div>
        </div>

            <button class="hide-btn" @click="$emit('hide')">Скрыть</button>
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
  
  .effect-detail-card {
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

  .conditions-section {
  margin-bottom: 25px;
  background: #fdfaf0;
  border-radius: 4px;
  padding: 10px;
  border-left: 3px solid #dccc94;
}

  .cond-group {
    margin-bottom: 15px;
  }

  .cond-group:last-child {
    margin-bottom: 0;
  }

  .cond-title {
    font-size: 0.75rem;
    text-transform: uppercase;
    color: #8a7a4a;
    margin: 0 0 8px 0;
    letter-spacing: 1px;
    font-weight: bold;
  }

  .cond-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .cond-list li {
    font-size: 0.9rem;
    color: #444;
    padding: 4px 0;
    border-bottom: 1px solid rgba(220, 204, 148, 0.3);
  }

  .cond-list li:last-child {
    border-bottom: none;
  }

  .modifier li {
    font-weight: 500;
    color: #2c2c2c;
  }
    
</style>