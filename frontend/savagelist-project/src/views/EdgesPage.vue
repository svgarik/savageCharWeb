<script setup>
  import { onMounted, ref, computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import BaseLayout from '@/layouts/BaseLayout.vue';
  import EdgeItem from '@/components/edges/EdgeItem.vue';
  import EdgeDetail from '@/components/edges/EdgeDetail.vue';
  import EdgeForm from '@/components/edges/EdgeForm.vue';
  import useEdgesStore from '@/stores/edges';
  import useUserStore from '@/stores/user';
  import { useCurrentCharacterStore } from '@/stores/currentCharacter';
  import { useRouter } from 'vue-router';

  const router = useRouter();

  const userStore = useUserStore()
  const { token } = storeToRefs(userStore)

  const edgesStore = useEdgesStore();
  const currentCharacterStore = useCurrentCharacterStore();

  const selectedEdge = ref(null);
  const edgeEffectLinks = computed(() => {
    return selectedEdge.value?.edgeEffects?.map(ee => ({
      id: ee.id,
      effectId: ee.effectId
    })) || [];
  });

  const isCreating = ref(false);
  const isEditing = ref(false);

  const selectEdge = (edge) => {
    selectedEdge.value = edge;
    isCreating.value = false;
    isEditing.value = false;
    console.log(edge)
  };

  const startCreating = () => {
    selectedEdge.value = null;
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
    isCreating.value = false;
    isEditing.value = false;
    if (isEditing.value) {
      selectedEdge.value = await edgesStore.updateEdge(data, token.value);
    } else {
      selectedEdge.value = await edgesStore.createEdge(data, token.value);
    }
    console.log(selectedEdge.value, "selectedEdge")
  };

  const handleDelete = async (id) => {
    if (confirm('Удалить эту черту?')) {
        await edgesStore.deleteEdge(id, token.value);
        selectedEdge.value = null;
    }
  }

  const edgeTypeLabels = {
    edge: 'Черты (Edges)',
    hindrances: 'Изъяны (Hindrances)',
    raceEdge: 'Расовые черты',
    raceHindrances: 'Расовые изъяны',
    other: 'Прочее'
  };

  const searchQuery = ref('');

  const groupedEdges = computed(() => {
      const groups = {};
      const query = searchQuery.value.toLowerCase().trim();

      const filtered = edgesStore.edges.filter(edge => {
          return edge.name.toLowerCase().includes(query);
      });

      filtered.forEach(edge => {
          const type = edge.type || 'other';

          if (!groups[type]) {
              groups[type] = [];
          }

          const edgeWithLinks = {
            ...edge,
            edgeEffectLinks: edge.edgeEffects?.map(ee => ({
              id: ee.id,
              effectId: ee.effectId
            })) || []
          };

          groups[type].push(edgeWithLinks);
      });

      return groups;
  });

  onMounted(async () => {
    await edgesStore.getEdges(token.value);
  });

  const goToChar = () => {
    router.push({ name: 'character-edges', params: { id: currentCharacterStore.character.id } });
  };
</script>

<template>
  <BaseLayout>
    <div class="edges-page">
      <div :class="['edges-layout', { 'is-split': selectedEdge || isCreating }]">

        <!-- ЛЕВАЯ КОЛОНКА: Список и поиск -->
        <div class="edges-list-container">
          <div class="list-header">
            <button v-if="currentCharacterStore.selectedId" @click="goToChar" class="back-btn">← К списку черт персонажа</button>
            <h1>Черты</h1>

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
            <div v-for="(edges, attrKey) in groupedEdges" :key="attrKey" class="attribute-group">
              <h3 class="attribute-title">{{ edgeTypeLabels[attrKey] || 'Прочее' }}</h3>
              <EdgeItem
                v-for="edge in edges"
                :key="edge.id"
                :name="edge.name"
                :class="{ 'is-selected': selectedEdge?.id === edge.id }"
                @select="selectEdge(edge)"
              />
            </div>

            <div v-if="Object.keys(groupedEdges).length === 0" class="no-results">
              Ничего не найдено
            </div>
          </div>

          <button class="add-edge-btn" @click="startCreating">
            <span class="plus-icon">+</span>
            Создать новую черту
          </button>
        </div>

        <!-- ПРАВАЯ КОЛОНКА: Форма или Детали -->
        <div class="edges-detail-container">
          <EdgeForm
            v-if="isCreating || isEditing"
            :initialData="isEditing ? selectedEdge : null"
            @cancel="cancelSubmit"
            @submit="handleSubmit"
          />

          <EdgeDetail
            v-else-if="selectedEdge"
            :id = "selectedEdge.id"
            :title="selectedEdge.name"
            :description="selectedEdge.description"
            :effectIds="selectedEdge.edgeEffectLinks"
            @hide="selectedEdge = null"
            @edit="startEditing"
            @delete="handleDelete(selectedEdge.id)"
          />
        </div>

      </div>
    </div>
  </BaseLayout>
</template>

<style scoped>
    .edges-page {
      max-width: 1200px;
      margin: 0 auto;
    }
    .edges-layout {
      display: flex;
      gap: 40px;
      min-height: 400px;
      transition: all 0.3s ease;
    }
    .edges-list-container {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .edges-detail-container {
      flex: 0;
      width: 0;
      opacity: 0;
      transition: all 0.3s ease;
      overflow: visible;
    }

    .edges-layout.is-split .edges-detail-container {
        flex: 1;
        width: auto;
        opacity: 1;
    }

    .add-edge-btn {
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

    .add-edge-btn:hover {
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
