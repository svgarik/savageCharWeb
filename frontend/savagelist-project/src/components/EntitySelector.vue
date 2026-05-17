<script setup>
    import { ref, computed } from 'vue';

    const props = defineProps({
      items: { type: Array, default: () => [] }, // Список всех доступных сущностей
      alreadySelectedIds: { type: Array, default: () => [] }, // Что уже добавлено (чтобы скрыть из списка)
      placeholder: { type: String, default: 'Поиск...' },
      label: { type: String, default: 'Добавить элемент' },
      allowRepeat: { type: Boolean, default: false }
    });

    const emit = defineEmits(['select']);

    const isDropdownOpen = ref(false);
    const searchQuery = ref('');

    // Фильтруем список: убираем уже выбранные и применяем поиск
    const filteredItems = computed(() => {
        const query = searchQuery.value.toLowerCase();
        return props.items.filter(item => {
            const isNotSelected = props.allowRepeat || !props.alreadySelectedIds.includes(item.id);
            const matchesSearch = item.name.toLowerCase().includes(query);
            return isNotSelected && matchesSearch;
        });
    });

    const handleSelect = (item) => {
        emit('select', item);
        searchQuery.value = '';
        isDropdownOpen.value = false;
    };
</script>

<template>
  <div class="entity-selector">
    <button type="button" class="btn-toggle" @click="isDropdownOpen = !isDropdownOpen">
      {{ isDropdownOpen ? 'Закрыть список' : label }}
    </button>
    <div v-if="isDropdownOpen" class="selector-dropdown">
        <input 
            v-model="searchQuery" 
            type="text" 
            :placeholder="placeholder" 
            class="search-input"
            auto-focus
        />
        
        <ul class="items-list">
            <li v-for="item in filteredItems" :key="item.id" @click="handleSelect(item)">
            <slot name="item" :item="item">
                {{ item.name }}
            </slot>
            </li>
            <li v-if="filteredItems.length === 0" class="no-results">
            Ничего не найдено
            </li>
        </ul>
    </div>
  </div>
</template>

<style scoped>
.entity-selector { position: relative; width: 100%; margin: 10px 0; }

.btn-toggle {
  width: 100%;
  padding: 8px;
  background: #fdfaf3;
  border: 1px dashed #dccc94;
  color: #8a7a4a;
  cursor: pointer;
  font-weight: 600;
  border-radius: 4px;
}

.selector-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #dccc94;
  border-top: none;
  z-index: 100;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  border-radius: 0 0 8px 8px;
}

.search-input {
  width: 100%;
  padding: 10px;
  border: none;
  border-bottom: 1px solid #eee;
  outline: none;
  box-sizing: border-box;
}

.items-list {
  max-height: 200px;
  overflow-y: auto;
  list-style: none;
  margin: 0;
  padding: 0;
}

.items-list li {
  padding: 10px;
  cursor: pointer;
  transition: background 0.2s;
}

.items-list li:hover { background: #f5eedc; }
.no-results { color: #999; font-style: italic; text-align: center; }

.selector-dropdown {
  position: absolute; /* Список будет всплывать ПОВЕРХ контента */
  top: 100%;          /* Сразу под кнопкой/инпутом */
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #dccc94;
  border-radius: 0 0 8px 8px;
  z-index: 1000;      /* Чтобы был выше всех остальных элементов в карточке */
  box-shadow: 0 10px 20px rgba(0,0,0,0.1);
  display: flex;
  flex-direction: column;
}

.items-list {
  margin: 0;
  padding: 0;
  list-style: none;
  
  /* ВОТ ЗДЕСЬ МАГИЯ СКРОЛЛА */
  max-height: 250px;    /* Максимальная высота списка */
  overflow-y: auto;     /* Включаем вертикальную прокрутку */
  
  /* Кастомизация скроллбара (опционально, для красоты) */
  scrollbar-width: thin;
  scrollbar-color: #dccc94 #fdfaf3;
}

/* Стили для полосы прокрутки в Chrome/Safari */
.items-list::-webkit-scrollbar {
  width: 6px;
}
.items-list::-webkit-scrollbar-track {
  background: #fdfaf3;
}
.items-list::-webkit-scrollbar-thumb {
  background-color: #dccc94;
  border-radius: 10px;
}
</style>