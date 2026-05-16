<script setup>
    import { onMounted, ref, computed } from 'vue';
    import { storeToRefs } from 'pinia';
    import { useCurrentCharacterStore } from '@/stores/currentCharacter';
    import { useRouter } from 'vue-router';
    import useItemsStore from '@/stores/items';
    import useUserStore from '@/stores/user';

    import CharacterItemDetail from '@/components/currentChar/CharacterItemDetail.vue';
    import ItemItem from '@/components/items/ItemItem.vue';
    import BaseLayout from '@/layouts/BaseLayout.vue';
    import EntitySelector from '@/components/EntitySelector.vue';

    const router = useRouter();
    const charStore = useCurrentCharacterStore();
    const itemsStore = useItemsStore();
    const userStore = useUserStore();
    const { token } = storeToRefs(userStore);

    const selectedItemId = ref(null);

    const selectedItem = computed(() => {
        if (!selectedItemId.value) return null;
        return characterItemsFull.value.find(item => item.id === selectedItemId.value) || null;
    });

    const searchQuery = ref('');

    const char = computed(() => charStore.character);

    const existingItemIds = computed(() => {
      return char.value?.items.map(s => s.itemId) || [];
    });

    const handleAddNewItem = async (baseItem) => {
      console.log(`API Trigger: Добавление нового предмета ${baseItem.description} (ID: ${baseItem.id})`);
      charStore.giveItem(baseItem.id, token.value)
    };

    const selectItem = (item) => {
      console.log("Выбран предмет с ID:", item.id);
      selectedItemId.value = item.id;
  };

    const itemTypeLabels = {
      weapon: "Оружие",
      armor: "Броня",
      equipment: "Снаряжение"
    }

    const handleDeleteItem = async (itemId) => {
        // 1. Спрашиваем подтверждение (опционально, но полезно)
        if (!confirm('Вы уверены, что хотите удалить этот предмет из листа персонажа?')) {
            return;
        }

        console.log(`API Trigger: Удаление предмета с ID ${itemId}`);
        charStore.removeItem(itemId, token.value)
        if (selectedItem.value?.id === itemId) {
            selectedItem.value = null;
        }
    };

    const characterItemsFull = computed(() => {
        if (!char.value || !itemsStore.items.length) return [];

        return char.value.items.map(charItem => {
            const globalInfo = itemsStore.items.find(s => s.id === charItem.itemId);
            return {
              ...globalInfo,
              status: charItem.status,
              quantity: charItem.quantity
            };
        });
    });

    const groupedItems = computed(() => {
        const groups = {};
        Object.keys(itemTypeLabels).forEach(key => {
            groups[key] = [];
        });

        const query = searchQuery.value.toLowerCase().trim();

        const filtered = characterItemsFull.value.filter(item => {
            if (!item || !item.name) return false; 
            return item.name.toLowerCase().includes(query);
        });
        
        filtered.forEach(item => {
            const type = item.type || 'other'; 
            
            if (!groups[type]) {
                groups[type] = [];
            }
            groups[type].push(item);
        });

        const sortedGroups = {};
        Object.keys(groups).forEach(key => {
            if (groups[key].length > 0) {
                sortedGroups[key] = groups[key];
            }
        });

        return sortedGroups;
    });

    onMounted(async () => {
        if (itemsStore.items.length === 0) {
            await itemsStore.getItems(token.value);
        }
    });

    const goBack = () => {
        router.push({ name: 'items' });
    };

    const handleQtyChange = (id, value) => {
      console.log(id, value)
      charStore.quantityChange(id, value, token.value)
    }
    
    const handleStatusChange = (id, value) => {
      charStore.statusChange(id, value, token.value)
    }

</script>

<template>
  <BaseLayout>
    <div class="items-page">
      
      <button @click="goBack" class="back-btn">← К списку всех предметов
        
      </button>

      <div :class="['items-layout', { 'is-split': selectedItem }]">
          
          <div class="items-list-container">
              <div class="list-header">
                  <h1>Предметы персонажа</h1>
                  <div class="search-wrapper">
                      <input v-model="searchQuery" type="text" placeholder="Поиск предмета..." class="search-input" />
                  </div>
              </div>

              <div class="list-items">
                <div v-for="(items, attrKey) in groupedItems" :key="attrKey" class="type-group">
                  <h3 class="type-title">{{ itemTypeLabels[attrKey] || 'Прочее' }}</h3>
                  
                  <div 
                    v-for="item in items" 
                    :key="item.id" 
                    class="item-entry"
                  >
                    <ItemItem 
                      :name="item.name || 'Без имени'"
                      class="item-main-info"
                      :class="{ 'is-selected': selectedItem?.id === item.id }"
                      @select="selectItem(item)"
                    />
                    
                    <button 
                      class="delete-row-btn" 
                      @click.stop="handleDeleteItem(item.id)"
                      title="Удалить предмет"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
          </div>
          <div class="items-detail-container">
              <CharacterItemDetail 
                v-if="selectedItem"
                :item="selectedItem"
                @hide="selectedItemId = null"
                :action-hide="true"
                @updateQuantity="(newQty) => handleQtyChange(selectedItem.id, newQty)"
                @updateStatus="(newStatus) => handleStatusChange(selectedItem.id, newStatus)"
              />
          </div>

      </div>
      
      <div class="add-item-section">
        <EntitySelector 
          :items="itemsStore.items" 
          :alreadySelectedIds="existingItemIds"
          placeholder="Введите название предмета..."
          label="+ Получить предмет"
          @select="handleAddNewItem"
        >
          <template #item="{ item }">
            <div class="selector-item">
              <span class="item-name">{{ item.name }}</span>
              <small class="item-attr">({{ itemTypeLabels[item.type] || item.type }})</small>
            </div>
          </template>
        </EntitySelector>
      </div>

    </div>
  </BaseLayout>
</template>

<style scoped>
.items-page { max-width: 1200px; margin: 0 auto; padding: 20px; }

/* Добавили align-items: flex-start, чтобы контейнер подстраивался под максимальную высоту из двух колонок */
.items-layout { 
  display: flex; 
  gap: 30px; 
  transition: 0.3s; 
  align-items: flex-start; 
}

.items-list-container { flex: 1; }

/* В закрытом состоянии overflow: hidden прячет пустую колонку */
.items-detail-container { 
  flex: 0; 
  width: 0; 
  opacity: 0; 
  transition: 0.3s; 
  overflow: hidden; 
}

/* В открытом состоянии меняем на overflow: visible, чтобы браузер честно считал высоту карточки и двигал кнопку */
.items-layout.is-split .items-detail-container { 
  flex: 0.8; 
  width: auto; 
  opacity: 1; 
  overflow: visible; 
}

/* Стили строки навыка */
.item-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 15px;
    background: white;
    border-bottom: 1px solid #eee;
    cursor: pointer;
    transition: 0.2s;
}

.item-row:hover { background: #fdfaf0; }
.item-row.is-selected { border-left: 4px solid #dccc94; background: #fdfaf0; }

.item-info { display: flex; flex-direction: column; }
.item-name { font-weight: bold; color: #222; }
.item-value { color: #8a7a4a; font-family: 'Courier New', Courier, monospace; font-weight: bold; }

/* Кнопки управления */
.item-controls { display: flex; gap: 15px; }
.control-group { display: flex; align-items: center; gap: 5px; }
.control-group label { font-size: 0.7rem; text-transform: uppercase; color: #999; margin-right: 5px; }

.control-group button {
    width: 24px;
    height: 24px;
    border: 1px solid #dccc94;
    background: white;
    cursor: pointer;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
}

.control-group button:hover { background: #dccc94; color: white; }

.search-input {
    width: 100%;
    padding: 10px;
    border: 1px solid #dccc94;
    border-radius: 4px;
    margin-bottom: 20px;
}

.type-title {
    margin-top: 20px;
    font-size: 0.85rem;
    color: #1e2329;
    text-transform: uppercase;
    letter-spacing: 1px;
    padding: 5px 15px;
    background: #f9f9f9;
    border-bottom: 1px solid #eee;
}

.back-btn {
    background: none;
    border: none;
    color: #666;
    cursor: pointer;
    font-size: 0.9rem;
    padding: 5px 0;
    transition: 0.2s;
    margin-bottom: 15px;
}

.add-item-section {
  margin-top: 30px;
  padding: 0 10px;
  margin-bottom: 50px;
}

/* Стили для элементов внутри выпадающего списка */
.selector-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.item-name {
  font-weight: 500;
}

.item-attr {
  color: #8a7a4a;
  font-size: 0.75rem;
  font-style: italic;
}

/* Перекрываем стиль кнопки из виджета */
:deep(.btn-toggle) {
  height: 50px;
  font-size: 1rem;
  transition: all 0.2s ease;
  background-color: #fffdf5;
}

:deep(.btn-toggle:hover) {
  background-color: #f5eedc;
  border-style: solid;
  color: #5d4037;
}

.item-entry {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  transition: transform 0.2s;
}

.item-main-info {
  flex: 1; /* Занимает всё свободное место */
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