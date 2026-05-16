<script setup>
  import { onMounted, ref, computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import BaseLayout from '@/layouts/BaseLayout.vue';
  import ItemItem from '@/components/items/ItemItem.vue';
  import ItemDetail from '@/components/items/ItemDetail.vue';
  import ItemForm from '@/components/items/ItemForm.vue';
  import useItemsStore from '@/stores/items';
  import useUserStore from '@/stores/user';
  import { useCurrentCharacterStore } from '@/stores/currentCharacter';
  import { useRouter } from 'vue-router';

  const router = useRouter();

  const userStore = useUserStore()
  const { token } = storeToRefs(userStore)

  const itemsStore = useItemsStore();
  const currentCharacterStore = useCurrentCharacterStore();

  const selectedItem = ref(null);
  const isCreating = ref(false);
  const isEditing = ref(false);

  const selectItem = (item) => {
    selectedItem.value = item;
    isCreating.value = false;
    isEditing.value = false;
    console.log(item)
  };

  const startCreating = () => {
    selectedItem.value = null;
    isCreating.value = true;
    isEditing.value = false;
  };

  const cancelSubmit = () => {
    isCreating.value = false;
    isEditing.value = false;
  };

  const startEditing = () => {
    isEditing.value = true;
  };

  async function handleSubmit(data) {
    if (isEditing.value) {
      selectedItem.value = await itemsStore.updateItem(data, token.value);
    } else {
      selectedItem.value = await itemsStore.createItem(data, token.value);
    }
    console.log(selectedItem.value, "selectedItem")
    isCreating.value = false;
    isEditing.value = false;
  };

  const handleDelete = async (id) => {
    if (confirm('Удалить этот предмет?')) {
        await itemsStore.deleteItem(id, token.value);
        selectedItem.value = null;
    }
  }

  const itemTypeLabels = {
    weapon: "Оружие",
    armor: "Броня",
    equipment: "Снаряжение"
  }

  const searchQuery = ref('');

  const groupedItems = computed(() => {
      const groups = {};
      const query = searchQuery.value.toLowerCase().trim();

      const filtered = itemsStore.items.filter(item => {
          return item.name.toLowerCase().includes(query);
      });
      
      filtered.forEach(item => {
          const type = item.type || 'other'; 
          
          if (!groups[type]) {
              groups[type] = [];
          }
          groups[type].push(item);
      });

      return groups;
  });

  onMounted(async () => {
    await itemsStore.getItems(token.value);
  });

  const goToChar = () => {
    router.push({ name: 'character-items', params: { id: currentCharacterStore.character.id } });
  };
</script>

<template>
  <BaseLayout>
    <div class="items-page">
      <div :class="['items-layout', { 'is-split': selectedItem || isCreating }]">
        
        <!-- ЛЕВАЯ КОЛОНКА: Список и поиск -->
        <div class="items-list-container">
          <div class="list-header">
            <button v-if="currentCharacterStore.selectedId" @click="goToChar" class="back-btn">← К списку предметов персонажа</button>
            <h1>Предметы</h1>
            
            <div class="search-wrapper">
              <input 
                v-model="searchQuery" 
                type="text" 
                placeholder="Поиск по названию..." 
                class="search-input"
              />
              <span v-if="searchQuery" class="clear-search" @click="searchQuery = ''">×</span>
            </div>
          </div>

          <!-- Список групп -->
          <div class="list-items">
            <div v-for="(items, attrKey) in groupedItems" :key="attrKey" class="attribute-group">
              <h3 class="attribute-title">{{ itemTypeLabels[attrKey] || 'Прочее' }}</h3>
              <ItemItem 
                v-for="item in items" 
                :key="item.id" 
                :name="item.name"
                :class="{ 'is-selected': selectedItem?.id === item.id }"
                @select="selectItem(item)"
              />
            </div>
            
            <div v-if="Object.keys(groupedItems).length === 0" class="no-results">
              Ничего не найдено
            </div>
          </div>

          <button class="add-item-btn" @click="startCreating">
            <span class="plus-icon">+</span>
            Создать новый предмет
          </button>
        </div>

        <!-- ПРАВАЯ КОЛОНКА: Форма или Детали -->
        <div class="items-detail-container">
          <ItemForm 
            v-if="isCreating || isEditing"
            :initialData="isEditing ? selectedItem : null"
            @cancel="cancelSubmit"
            @submit="handleSubmit"
          />

          <ItemDetail 
            v-else-if="selectedItem"
            :id = "selectedItem.id"
            :title="selectedItem.name"
            :description="selectedItem.description"
            :effectIds="selectedItem.effects"
            :weight="selectedItem.weight"
            :cost="selectedItem.cost"
            @hide="selectedItem = null"
            @edit="startEditing"
            @delete="handleDelete(selectedItem.id)"
          />
        </div>

      </div>
    </div>
  </BaseLayout>
</template>

<style scoped>
    .items-page {
      max-width: 1200px;
      margin: 0 auto;
    }
    .items-layout {
      display: flex;
      gap: 40px; 
      min-height: 400px;
      transition: all 0.3s ease;
    }
    .items-list-container {
      flex: 1; 
      display: flex;
      flex-direction: column;
    }
    .items-detail-container { 
      flex: 0;
      width: 0;
      opacity: 0;
      transition: all 0.3s ease;
      overflow: visible;
    }

    .items-layout.is-split .items-detail-container {
        flex: 1;
        width: auto;
        opacity: 1;
    }

    .add-item-btn {
        margin-top: 20px;
        background: transparent;
        border: 2px dashed #d4c183;
        color: #666;
        padding: 15px;
        border-radius: 8px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
    }

    .add-item-btn:hover {
        background: rgba(212, 193, 131, 0.05);
        border-style: solid;
    }

    .search-wrapper {
      position: relative;
      margin-bottom: 20px;
    }

    .search-input {
      width: 100%;
      padding: 10px 35px 10px 12px;
      border: 1px solid #dccc94;
      border-radius: 4px;
      background-color: #fffdf5; /* Легкий оттенок пергамента */
      font-family: inherit;
      font-size: 0.9rem;
      box-sizing: border-box;
      outline: none;
      transition: box-shadow 0.2s;
    }

    .search-input:focus {
      box-shadow: 0 0 5px rgba(220, 204, 148, 0.5);
    }

    .clear-search {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      cursor: pointer;
      color: #8a7a4a;
      font-size: 1.2rem;
      font-weight: bold;
    }

    .no-results {
      text-align: center;
      color: #999;
      font-style: italic;
      margin-top: 20px;
    }

    .back-btn {
      background: none;
      border: none;
      color: #666;
      cursor: pointer;
      font-size: 0.9rem;
      padding: 5px 0;
      transition: 0.2s;
    }
</style>