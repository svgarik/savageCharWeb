<script setup>
  import { onMounted, ref, computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import BaseLayout from '@/layouts/BaseLayout.vue';
  import EffectItem from '@/components/effects/EffectItem.vue';
  import EffectDetail from '@/components/effects/EffectDetail.vue';
  import EffectForm from '@/components/effects/EffectForm.vue';
  import useEffectsStore from '@/stores/effects';
  import useUserStore from '@/stores/user';
  import { useRouter } from 'vue-router';
  import { useCurrentCharacterStore } from '@/stores/currentCharacter';

  const router = useRouter();

  const currentCharacterStore = useCurrentCharacterStore();

  const userStore = useUserStore()
  const { token } = storeToRefs(userStore)

  const effectsStore = useEffectsStore();

  const selectedEffect = ref(null);
  const isCreating = ref(false);
  const isEditing = ref(false);

  const selectEffect = (effect) => {
    selectedEffect.value = effect;
    isCreating.value = false;
    isEditing.value = false;
    console.log(effect)
  };

  const startCreating = () => {
    selectedEffect.value = null;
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
      selectedEffect.value = await effectsStore.updateEffect(data, token.value);
    } else {
      selectedEffect.value = await effectsStore.createEffect(data, token.value);
    }
    isCreating.value = false;
    isEditing.value = false;
  };

  const handleDelete = async (id) => {
    if (confirm('Удалить этот навык?')) {
        await effectsStore.deleteEffect(id, token.value);
        selectedEffect.value = null;
    }
  }

  const searchQuery = ref('');

  const filteredEffects = computed(() => {
      const query = searchQuery.value.toLowerCase().trim();

      const filtered = effectsStore.effects.filter(effect => {
          return effect.name.toLowerCase().includes(query);
      });

      return filtered;
  });

  onMounted(async () => {
    await effectsStore.getEffects(token.value);
  });

  const goToChar = () => {
    router.push({ name: 'character-effects', params: { id: currentCharacterStore.character.id } });
  };
</script>

<template>
  <BaseLayout>
    <div class="effects-page">
      <div :class="['effects-layout', { 'is-split': selectedEffect || isCreating }]">
        
        <!-- ЛЕВАЯ КОЛОНКА: Список и поиск -->
        <div class="effects-list-container">
          <div class="list-header">
            <button v-if="currentCharacterStore.selectedId" @click="goToChar" class="back-btn">← К списку эффектов персонажа</button>
            <h1>Эффекты</h1>
            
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
              <EffectItem 
                v-for="effect in filteredEffects" 
                :key="effect.id" 
                :name="effect.name"
                :class="{ 'is-selected': selectedEffect?.id === effect.id }"
                @select="selectEffect(effect)"
              />
            
            <div v-if="Object.keys(filteredEffects).length === 0" class="no-results">
              Ничего не найдено
            </div>
          </div>

          <button class="add-effect-btn" @click="startCreating">
            <span class="plus-icon">+</span>
            Создать новый эффект
          </button>
        </div>

        <!-- ПРАВАЯ КОЛОНКА: Форма или Детали -->
        <div class="effects-detail-container">
          <EffectForm 
            v-if="isCreating || isEditing"
            :initialData="isEditing ? selectedEffect : null"
            @cancel="cancelSubmit"
            @submit="handleSubmit"
          />

          <EffectDetail 
            v-else-if="selectedEffect" 
            :id = "selectedEffect.id"
            :title="selectedEffect.name"
            :description="selectedEffect.description" 
            :conditions="selectedEffect.conditions"
            @hide="selectedEffect = null"
            @edit="startEditing"
            @delete="handleDelete(selectedEffect.id)"
          />
        </div>

      </div>
    </div>
  </BaseLayout>
</template>

<style scoped>
    .effects-page {
      max-width: 1200px;
      margin: 0 auto;
    }
    .effects-layout {
      display: flex;
      gap: 40px; 
      min-height: 400px;
      transition: all 0.3s ease;
    }
    .effects-list-container {
      flex: 1; 
      display: flex;
      flex-direction: column;
    }
    .effects-detail-container { 
      flex: 0;
      width: 0;
      opacity: 0;
      transition: all 0.3s ease;
      overflow: hidden;
    }

    .effects-layout.is-split .effects-detail-container {
        flex: 1;
        width: auto;
        opacity: 1;
    }

    .add-effect-btn {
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

    .add-effect-btn:hover {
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