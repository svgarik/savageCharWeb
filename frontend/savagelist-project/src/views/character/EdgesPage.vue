<script setup>
    import { onMounted, ref, computed, effect } from 'vue';
    import { storeToRefs } from 'pinia';
    import { useCurrentCharacterStore } from '@/stores/currentCharacter';
    import { useRouter } from 'vue-router';
    import useEdgesStore from '@/stores/edges';
    import useUserStore from '@/stores/user';

    import EdgeDetail from '@/components/edges/EdgeDetail.vue';
    import EdgeItem from '@/components/edges/EdgeItem.vue';
    import BaseLayout from '@/layouts/BaseLayout.vue';
    import EntitySelector from '@/components/EntitySelector.vue';

    const router = useRouter();
    const charStore = useCurrentCharacterStore();
    const edgesStore = useEdgesStore();
    const userStore = useUserStore();
    const { token } = storeToRefs(userStore);

    const selectedEdge = ref(null);
    const searchQuery = ref('');

    const char = computed(() => charStore.character);

    const existingEdgeIds = computed(() => {
      return char.value?.edges.map(s => s.edgeId) || [];
    });

    const handleAddNewEdge = async (baseEdge) => {
      console.log(`API Trigger: Добавление новой черты ${baseEdge.description} (ID: ${baseEdge.id})`);
      charStore.giveEdge(baseEdge.id, token.value)
    };

    const selectEdge = (edge) => {
      console.log(edge)
      selectedEdge.value = edge
    }

    const handleDeleteEdge = async (edgeId) => {
        // 1. Спрашиваем подтверждение (опционально, но полезно)
        if (!confirm('Вы уверены, что хотите удалить эту черту из листа персонажа?')) {
            return;
        }

        console.log(`API Trigger: Удаление черты с ID ${edgeId}`);
        charStore.removeEdge(edgeId, token.value)
        if (selectedEdge.value?.id === edgeId) {
            selectedEdge.value = null;
        }
    };

    const edgeTypeLabels = {
      edge: 'Черты (Edges)',
      hindrances: 'Изъяны (Hindrances)',
      raceEdge: 'Расовые черты',
      raceHindrances: 'Расовые изъяны',
      other: 'Прочее'
    };

    const characterEdgesFull = computed(() => {
        if (!char.value || !edgesStore.edges.length) return [];

        return char.value.edges.map(charEdge => {
            const globalInfo = edgesStore.edges.find(s => s.id === charEdge.edgeId);
            return {
              ...charEdge,
              name: globalInfo?.name,
              description: globalInfo?.description,
              type: globalInfo?.type || 'other',
              effects: globalInfo?.effects
            }
        });
    });

    const groupedEdges = computed(() => {
        const groups = {};
        Object.keys(edgeTypeLabels).forEach(key => {
            groups[key] = [];
        });

        const query = searchQuery.value.toLowerCase().trim();

        const filtered = characterEdgesFull.value.filter(edge => {
            if (!edge || !edge.name) return false; 
            return edge.name.toLowerCase().includes(query);
        });
        
        filtered.forEach(edge => {
            const type = edge.type || 'other'; 
            
            if (!groups[type]) {
                groups[type] = [];
            }
            groups[type].push(edge);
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
        if (edgesStore.edges.length === 0) {
            await edgesStore.getEdges(token.value);
        }
    });

    const goBack = () => {
        router.push({ name: 'edges' });
    };

</script>

<template>
  <BaseLayout>
    <div class="edges-page">
      
      <button @click="goBack" class="back-btn">← К списку всех черт

      </button>

      <div :class="['edges-layout', { 'is-split': selectedEdge }]">
          
          <div class="edges-list-container">
              <div class="list-header">
                  <h1>Черты персонажа</h1>
                  <div class="search-wrapper">
                      <input v-model="searchQuery" type="text" placeholder="Поиск черты..." class="search-input" />
                  </div>
              </div>

              <div class="list-items">
                <div v-for="(edges, attrKey) in groupedEdges" :key="attrKey" class="type-group">
                  <h3 class="type-title">{{ edgeTypeLabels[attrKey] || 'Прочее' }}</h3>
                  
                  <div 
                    v-for="edge in edges" 
                    :key="edge.id" 
                    class="edge-entry"
                  >
                    <EdgeItem 
                      :name="edge.name || 'Без имени'"
                      class="edge-main-info"
                      :class="{ 'is-selected': selectedEdge?.id === edge.id }"
                      @select="selectEdge(edge)"
                    />
                    
                    <button 
                      class="delete-row-btn" 
                      @click.stop="handleDeleteEdge(edge.id)"
                      title="Удалить черту"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
          </div>
          <div class="edges-detail-container">
              <EdgeDetail 
                v-if="selectedEdge"
                :id = "selectedEdge.id"
                :title="selectedEdge.name"
                :description="selectedEdge.description"
                :effectIds="selectedEdge.effects"
                @hide="selectedEdge = null"
                :action-hide="true"
              />
          </div>

      </div> <div class="add-edge-section">
        <EntitySelector 
          :items="edgesStore.edges" 
          :alreadySelectedIds="existingEdgeIds"
          placeholder="Введите название черты..."
          label="+ Получить черту"
          allow-repeat
          @select="handleAddNewEdge"
        >
          <template #item="{ item }">
            <div class="selector-item">
              <span class="item-name">{{ item.name }}</span>
              <small class="item-attr">({{ edgeTypeLabels[item.type] || item.type }})</small>
            </div>
          </template>
        </EntitySelector>
      </div>

    </div>
  </BaseLayout>
</template>

<style scoped>
.edges-page { max-width: 1200px; margin: 0 auto; padding: 20px; }

/* Добавили align-items: flex-start, чтобы контейнер подстраивался под максимальную высоту из двух колонок */
.edges-layout { 
  display: flex; 
  gap: 30px; 
  transition: 0.3s; 
  align-items: flex-start; 
}

.edges-list-container { flex: 1; }

/* В закрытом состоянии overflow: hidden прячет пустую колонку */
.edges-detail-container { 
  flex: 0; 
  width: 0; 
  opacity: 0; 
  transition: 0.3s; 
  overflow: hidden; 
}

/* В открытом состоянии меняем на overflow: visible, чтобы браузер честно считал высоту карточки и двигал кнопку */
.edges-layout.is-split .edges-detail-container { 
  flex: 0.8; 
  width: auto; 
  opacity: 1; 
  overflow: visible; 
}

/* Стили строки навыка */
.edge-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 15px;
    background: white;
    border-bottom: 1px solid #eee;
    cursor: pointer;
    transition: 0.2s;
}

.edge-row:hover { background: #fdfaf0; }
.edge-row.is-selected { border-left: 4px solid #dccc94; background: #fdfaf0; }

.edge-info { display: flex; flex-direction: column; }
.edge-name { font-weight: bold; color: #222; }
.edge-value { color: #8a7a4a; font-family: 'Courier New', Courier, monospace; font-weight: bold; }

/* Кнопки управления */
.edge-controls { display: flex; gap: 15px; }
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

.add-edge-section {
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

.edge-entry {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  transition: transform 0.2s;
}

.edge-main-info {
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