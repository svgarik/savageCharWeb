<script setup>
  import { onMounted, ref, computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import BaseLayout from '@/layouts/BaseLayout.vue';
  import RaceItem from '@/components/races/RaceItem.vue';
  import RaceDetail from '@/components/races/RaceDetail.vue';
  import RaceForm from '@/components/races/RaceForm.vue';
  import useRacesStore from '@/stores/races';
  import useUserStore from '@/stores/user';

  const userStore = useUserStore()
  const { token } = storeToRefs(userStore)

  const racesStore = useRacesStore();

  const selectedRace = ref(null);
  const isCreating = ref(false);
  const isEditing = ref(false);

  const selectRace = (race) => {
    selectedRace.value = race;
    isCreating.value = false;
    isEditing.value = false;
    console.log(race)
  };

  const startCreating = () => {
    selectedRace.value = null;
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
      selectedRace.value = await racesStore.updateRace(data, token.value);
    } else {
      selectedRace.value = await racesStore.createRace(data, token.value);
    }
    console.log(selectedRace.value, "selectedRace")
    isCreating.value = false;
    isEditing.value = false;
  };

  const handleDelete = async (id) => {
    if (confirm('Удалить эту расу?')) {
        await racesStore.deleteRace(id, token.value);
        selectedRace.value = null;
    }
  }

  const searchQuery = ref('');

  const filteredRaces = computed(() => {
      const query = searchQuery.value.toLowerCase().trim();

      const filtered = racesStore.races.filter(race => {
          return race.name.toLowerCase().includes(query);
      });

      return filtered;
  });

  onMounted(async () => {
    await racesStore.getRaces(token.value);
  });

</script>

<template>
  <BaseLayout>
    <div class="races-page">
      <div :class="['races-layout', { 'is-split': selectedRace || isCreating }]">
        
        <!-- ЛЕВАЯ КОЛОНКА: Список и поиск -->
        <div class="races-list-container">
          <div class="list-header">
            <h1>Расы</h1>
            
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
              <RaceItem 
                v-for="race in filteredRaces" 
                :key="race.id" 
                :name="race.name"
                :class="{ 'is-selected': selectedRace?.id === race.id }"
                @select="selectRace(race)"
              />
            
            <div v-if="Object.keys(filteredRaces).length === 0" class="no-results">
              Ничего не найдено
            </div>
          </div>

          <button class="add-race-btn" @click="startCreating">
            <span class="plus-icon">+</span>
            Создать новую черту
          </button>
        </div>

        <!-- ПРАВАЯ КОЛОНКА: Форма или Детали -->
        <div class="races-detail-container">
          <RaceForm 
            v-if="isCreating || isEditing"
            :initialData="isEditing ? selectedRace : null"
            @cancel="cancelSubmit"
            @submit="handleSubmit"
          />

          <RaceDetail 
            v-else-if="selectedRace"
            :id = "selectedRace.id"
            :title="selectedRace.name"
            :description="selectedRace.description"
            :edgeIds="selectedRace.edges"
            @hide="selectedRace = null"
            @edit="startEditing"
            @delete="handleDelete(selectedRace.id)"
          />
        </div>

      </div>
    </div>
  </BaseLayout>
</template>

<style scoped>
    .races-page {
      max-width: 1200px;
      margin: 0 auto;
    }
    .races-layout {
      display: flex;
      gap: 40px; 
      min-height: 400px;
      transition: all 0.3s ease;
    }
    .races-list-container {
      flex: 1; 
      display: flex;
      flex-direction: column;
    }
    .races-detail-container { 
      flex: 0;
      width: 0;
      opacity: 0;
      transition: all 0.3s ease;
      overflow: visible;
    }

    .races-layout.is-split .races-detail-container {
        flex: 1;
        width: auto;
        opacity: 1;
    }

    .add-race-btn {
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

    .add-race-btn:hover {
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