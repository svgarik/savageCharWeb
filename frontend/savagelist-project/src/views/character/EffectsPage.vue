<script setup>
    import { onMounted, ref, computed } from 'vue';
    import { storeToRefs } from 'pinia';
    import { useCurrentCharacterStore } from '@/stores/currentCharacter';
    import { useRouter } from 'vue-router';
    import useEffectsStore from '@/stores/effects';
    import useUserStore from '@/stores/user';

    import EffectDetail from '@/components/effects/EffectDetail.vue';
    import EffectItem from '@/components/effects/EffectItem.vue';
    import BaseLayout from '@/layouts/BaseLayout.vue';
    import EntitySelector from '@/components/EntitySelector.vue';
    import useEdgesStore from '@/stores/edges';
    import useItemsStore from '@/stores/items';
    import useRacesStore from '@/stores/races';
    import useGraphsStore from '@/stores/graphs';

    const router = useRouter();
    const charStore = useCurrentCharacterStore();
    const effectsStore = useEffectsStore();
    const edgesStore = useEdgesStore();
    const itemsStore = useItemsStore();
    const racesStore = useRacesStore();
    const userStore = useUserStore();
    const graphsStore = useGraphsStore()
    const { token } = storeToRefs(userStore);

    const selectedEffectId = ref(null);
    const searchQuery = ref('');

    const char = computed(() => charStore.character);

    const sourceLabels = {
      direct: 'Личные',
      race: 'От расы',
      edge: 'От черт',
      item: 'От экипировки'
    };

    // Хранилище для раундов. Ключом будет уникальная строка для каждого эффекта
    const effectRounds = ref({});

    // Хелпер для генерации уникального составного ключа в рамках интерфейса
    const getEffectKey = (effect) => {
        return `${effect.sourceType}-${effect.id}-${effect.instanceId || 'race'}`;
    };

    // 1. АГРЕГАТОР ЭФФЕКТОВ С УЧЕТОМ СТАТУСА АКТИВНОСТИ
    const characterEffectsFull = computed(() => {
        if (!char.value || !effectsStore.effects.length) return [];

        const allEffects = [];

        // Источник А: Личные эффекты персонажа
        if (char.value.effects) {
            char.value.effects.forEach(charEffect => {
                const effect = effectsStore.effects.find(e => e.id === charEffect.effectId);
                if (effect) {
                    allEffects.push({
                        ...effect,
                        sourceType: 'direct',
                        sourceName: 'Личный эффект',
                        instanceId: charEffect.id,           // ID строки связи для API
                        active: charEffect.active ?? true    // Текущий статус
                    });
                }
            });
        }

        // Источник Б: Преимущества персонажа (Edges)
        if (char.value.edges) {
            char.value.edges.forEach(charEdge => {
                const edgeId = charEdge.edgeId || charEdge;
                const globalEdge = edgesStore.edges.find(e => e.id === edgeId);
                if (globalEdge?.effects) {
                    globalEdge.effects.forEach(effId => {
                        const effect = effectsStore.effects.find(e => e.id === effId);
                        if (effect) {
                            allEffects.push({
                                ...effect,
                                sourceType: 'edge',
                                sourceName: `Преимущество: ${globalEdge.name}`,
                                instanceId: charEdge.id,          // ID строки связи edges
                                active: charEdge.active ?? true   // Статус берем от Edge
                            });
                        }
                    });
                }
            });
        }

        // Источник В: Раса персонажа (Всегда активны, бегунок заблокирован)
        const raceId = char.value.raceId || char.value.race?.id;
        if (raceId) {
            const globalRace = racesStore.races.find(r => r.id === raceId);
            if (globalRace) {
                const raceEdgeIds = globalRace.edges || globalRace.edgeIds || [];
                raceEdgeIds.forEach(edgeId => {
                    const globalEdge = edgesStore.edges.find(e => e.id === edgeId);
                    if (globalEdge?.effects) {
                        globalEdge.effects.forEach(effId => {
                            const effect = effectsStore.effects.find(e => e.id === effId);
                            if (effect) {
                                allEffects.push({
                                    ...effect,
                                    sourceType: 'race',
                                    sourceName: `Раса: ${globalRace.name}`,
                                    instanceId: null,
                                    active: true 
                                });
                            }
                        });
                    }
                });
            }
        }

        // Источник Г: Экипированные предметы
        if (char.value.items) {
            char.value.items.forEach(charItem => {
                const globalItem = itemsStore.items.find(i => i.id === charItem.itemId);
                if (globalItem?.effects) {
                    globalItem.effects.forEach(effId => {
                        const effect = effectsStore.effects.find(e => e.id === effId);
                        if (effect) {
                            allEffects.push({
                                ...effect,
                                sourceType: 'item',
                                sourceName: `Предмет: ${globalItem.name}`,
                                instanceId: charItem.id, 
                                active: charItem.status === 'equipped' // Активен, если экипирован
                            });
                        }
                    });
                }
            });
        }

        return allEffects;
    });

    const selectedEffect = computed(() => {
        if (!selectedEffectId.value) return null;
        return characterEffectsFull.value.find(e => e.id === selectedEffectId.value) || null;
    });

    const existingEffectIds = computed(() => {
      return characterEffectsFull.value.map(s => s.id);
    });

    const groupedEffects = computed(() => {
        const groups = {};
        Object.keys(sourceLabels).forEach(key => { groups[key] = []; });
        const query = searchQuery.value.toLowerCase().trim();

        const filtered = characterEffectsFull.value.filter(effect => {
            if (!effect || !effect.name) return false; 
            return effect.name.toLowerCase().includes(query);
        });
        
        filtered.forEach(effect => {
            const source = effect.sourceType || 'direct'; 
            groups[source].push(effect);
        });

        const sortedGroups = {};
        Object.keys(groups).forEach(key => {
            if (groups[key].length > 0) sortedGroups[key] = groups[key];
        });

        return sortedGroups;
    });

  // 2. ОБРАБОТЧИК ПЕРЕКЛЮЧЕНИЯ АКТИВНОСТИ
  const handleToggleActive = async (target) => {
      const charId = char.value.id;
      const nextActiveState = !target.active;
      const statusValue = nextActiveState ? 1 : 0;
      const instanceId = target.instanceId;

      console.log(`Переключение активности для ${target.sourceType} (AssocID: ${instanceId}) на: ${nextActiveState}`);

      // Массив ключей графа, которые нужно будет пересчитать
      const changerKeys = [];

      // --- 1. ОБНОВЛЕНИЕ БАЗЫ И СБОР КЛЮЧЕЙ ДЛЯ ГРАФА ---

      if (target.sourceType === 'direct') {
          if (typeof charStore.toggleEffectActive === 'function') {
              await charStore.toggleEffectActive(instanceId, nextActiveState, token.value);
          } else {
              const found = char.value.effects.find(e => e.id === instanceId);
              if (found) found.active = nextActiveState;
          }
          
          // Для direct у нас нет связи со словарем, это чистый ID связи charEffect.id
          // Ключ: char-{charId}-eff-{charEffect.id}
          changerKeys.push(`char-${charId}-eff-${instanceId}`);
      }

      else if (target.sourceType === 'edge') {
          // База
          if (typeof charStore.toggleEdgeActive === 'function') {
              await charStore.toggleEdgeActive(instanceId, nextActiveState, token.value);
          } else {
              const found = char.value.edges.find(e => e.id === instanceId);
              if (found) found.active = nextActiveState;
          }

          // Ищем объект связи в персонаже
          const assoc = char.value.edges.find(e => e.id === instanceId);
          // Ищем саму черту в edgesStore. Благодаря loadRelationIds, её эффекты уже лежат там!
          const edgeDict = edgesStore.edges.find(e => e.id === assoc?.edgeId);
          
          if (edgeDict && edgeDict.effects) {
              // Генерируем ключ для каждого ID эффекта, который лежал в массиве
              // Ключ: char-{charId}-edge-{charEdge.id}-eff-{effect.id}
              edgeDict.effects.forEach(effId => {
                  changerKeys.push(`char-${charId}-edge-${instanceId}-eff-${effId}`);
              });
          }
      }

      else if (target.sourceType === 'item') {
          // База
          const targetStatus = nextActiveState ? 'equipped' : 'moving';
          await charStore.statusChange(instanceId, targetStatus, token.value);

          // Ищем предмет в инвентаре персонажа
          const assoc = char.value.items.find(i => i.id === instanceId);
          // Ищем базовый предмет в itemsStore
          const itemDict = itemsStore.items.find(i => i.id === assoc?.itemId);
          
          if (itemDict && itemDict.effects) {
              // Ключ: char-{charId}-item-{charItem.id}-eff-{effect.id}
              itemDict.effects.forEach(effId => {
                  changerKeys.push(`char-${charId}-item-${instanceId}-eff-${effId}`);
              });
          }
      }

      if (changerKeys.length > 0) {
          console.log(`Отправляем в граф ключи:`, changerKeys);
          for (const key of changerKeys) {
              await graphsStore.recalculateGraph(charId, key, statusValue, token.value);
          }
      }
  };

    const handleNextRound = async () => {
      console.log("⏱️ Симуляция следующего раунда: уменьшаем счетчики активных эффектов");
      
      // Проходим только по тем эффектам, которые сейчас отрендерены и активны
      for (const effect of characterEffectsFull.value) {
          if (!effect.active) continue;

          const key = getEffectKey(effect);
          const currentRounds = Number(effectRounds.value[key]) || 0;

          // Если изначально было > 0, то уменьшаем
          if (currentRounds > 0) {
              const nextRounds = currentRounds - 1;
              effectRounds.value[key] = nextRounds;

              // Если счетчик упал до 0 — выключаем эффект через твой же обработчик
              if (nextRounds === 0) {
                  console.log(`Эффект "${effect.name}" истек по времени и отключается.`);
                  await handleToggleActive(effect);
              }
          }
          // Если изначально было 0 (или пусто), мы ничего не делаем — эффект перманентный
      }
  };

    const handleAddNewEffect = async (baseEffect) => {
      await charStore.giveEffect(baseEffect.id, token.value);
    };

    const selectEffect = (effect) => {
      selectedEffectId.value = effect.id;
    };

    const handleDeleteEffect = async (effectId) => {
        if (!confirm('Вы уверены, что хотите удалить этот эффект из листа персонажа?')) return;

        await charStore.removeEffect(effectId, token.value);
        if (selectedEffectId.value === effectId) selectedEffectId.value = null;
    };

    onMounted(async () => {
        if (effectsStore.effects.length === 0) await effectsStore.getEffects(token.value);
        if (edgesStore.edges.length === 0) await edgesStore.getEdges(token.value);
        if (itemsStore.items.length === 0) await itemsStore.getItems(token.value);
        if (racesStore.races.length === 0) await racesStore.getRaces(token.value);
        if (graphsStore.graphs.length === 0 || graphsStore.graphs[0].charId !== charStore.character.id) await racesStore.createGraph(token.value);
    });

    const goBack = () => { router.push({ name: 'effects' }); };
</script>

<template>
  <BaseLayout>
    <div class="effects-page">
      <button @click="goBack" class="back-btn">← К списку всех эффектов</button>

      <div :class="['effects-layout', { 'is-split': selectedEffect }]">
          <div class="effects-list-container">
              <div class="list-header">
                  <h1>Черты персонажа</h1>

                  <button @click="handleNextRound" class="next-round-btn" title="Уменьшить длительность всех активных эффектов на 1 раунд">
                      ⏱️ Следующий раунд
                  </button>

                  <div class="search-wrapper">
                      <input v-model="searchQuery" type="text" placeholder="Поиск эффекта..." class="search-input" />
                  </div>
              </div>

              <div class="list-items">
                <div v-for="(effects, sourceKey) in groupedEffects" :key="sourceKey" class="type-group">
                  <h3 class="type-title">{{ sourceLabels[sourceKey] || 'Прочее' }}</h3>
                  
                  <div v-for="effect in effects" :key="effect.id" class="effect-entry" :class="{ 'is-inactive': !effect.active }">
                    
                    <label v-if="sourceKey !== 'race'" class="switch-toggle" title="Включить / Выключить эффект">
                      <input 
                        type="checkbox" 
                        :checked="effect.active" 
                        @change="handleToggleActive(effect)" 
                      />
                      <span class="slider round"></span>
                    </label>
                    <span v-else class="permanent-active-icon" title="Постоянный расовый эффект">⚡</span>

                    <div class="rounds-badge-wrapper" v-if="effect.active">
                      <input 
                        type="number" 
                        min="0"
                        placeholder="∞" 
                        v-model.number="effectRounds[getEffectKey(effect)]"
                        class="rounds-counter-input"
                        title="Оставшиеся раунды (0 или пусто — бесконечно)"
                      />
                      <span class="rounds-label" v-if="effectRounds[getEffectKey(effect)] > 0">р.</span>
                    </div>

                    <EffectItem 
                      :name="effect.name || 'Без имени'"
                      class="effect-main-info"
                      :class="{ 'is-selected': selectedEffectId === effect.id }"
                      @select="selectEffect(effect)"
                    />
                    
                    <span v-if="sourceKey !== 'direct'" class="source-tag">
                      {{ effect.sourceName }}
                    </span>
                    
                    <button 
                      v-if="sourceKey === 'direct'"
                      class="delete-row-btn" 
                      @click.stop="handleDeleteEffect(effect.instanceId)"
                      title="Удалить эффект"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
          </div>

          <div class="effects-detail-container">
              <EffectDetail 
                v-if="selectedEffect"
                :id="selectedEffect.id"
                :title="selectedEffect.name"
                :description="selectedEffect.description"
                :conditions="selectedEffect.conditions"
                @hide="selectedEffectId = null"
                :action-hide="true"
              />
          </div>
      </div> 

      <div class="add-effect-section">
        <EntitySelector 
          :items="effectsStore.effects" 
          :alreadySelectedIds="existingEffectIds"
          placeholder="Введите название эффекта..."
          label="+ Получить эффект"
          allow-repeat
          @select="handleAddNewEffect"
        >
          <template #item="{ item }">
            <div class="selector-item">
              <span class="item-name">{{ item.name }}</span>
              <small class="item-attr">({{ item.type }})</small>
            </div>
          </template>
        </EntitySelector>
      </div>
    </div>
  </BaseLayout>
</template>

<style scoped>
  /* СТИЛИ ДЛЯ КРАСИВОГО БЕГУНКА (TOGGLE SWITCH) */
  .switch-toggle {
    position: relative;
    display: inline-block;
    width: 38px;
    height: 20px;
    flex-shrink: 0;
  }

  .switch-toggle input { 
    opacity: 0;
    width: 0;
    height: 0;
  }

  .slider {
    position: absolute;
    cursor: pointer;
    top: 0; left: 0; right: 0; bottom: 0;
    background-color: #ccc;
    transition: .3s cubic-bezier(0.4, 0, 0.2, 1);
    border-radius: 20px;
  }

  .slider:before {
    position: absolute;
    content: "";
    height: 14px;
    width: 14px;
    left: 3px;
    bottom: 3px;
    background-color: white;
    transition: .3s cubic-bezier(0.4, 0, 0.2, 1);
    border-radius: 50%;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }

  input:checked + .slider {
    background-color: #8a7a4a; /* Золотисто-коричневый цвет активного состояния под стиль */
  }

  input:focus + .slider {
    box-shadow: 0 0 1px #8a7a4a;
  }

  input:checked + .slider:before {
    transform: translateX(18px);
  }

  /* Визуальное приглушение выключенного эффекта в списке */
  .effect-entry.is-inactive .effect-main-info {
    opacity: 0.5;
    filter: grayscale(0.6);
  }

  .permanent-active-icon {
    font-size: 1rem;
    color: #dccc94;
    padding: 0 12px 0 10px;
    user-select: none;
  }

  .source-tag {
    font-size: 0.75rem;
    padding: 3px 8px;
    background: #f0ecdb;
    border: 1px solid #dccc94;
    color: #5d4037;
    border-radius: 4px;
    white-space: nowrap;
    font-style: italic;
  }

  /* ... Твои базовые стили оформления ... */
  .effects-page { max-width: 1200px; margin: 0 auto; padding: 20px; }
  .effects-layout { display: flex; gap: 30px; transition: 0.3s; align-items: flex-start; }
  .effects-list-container { flex: 1; }
  .effects-detail-container { flex: 0; width: 0; opacity: 0; transition: 0.3s; overflow: hidden; }
  .effects-layout.is-split .effects-detail-container { flex: 0.8; width: auto; opacity: 1; overflow: visible; }
  .search-input { width: 100%; padding: 10px; border: 1px solid #dccc94; border-radius: 4px; margin-bottom: 20px; }
  .type-title { margin-top: 20px; font-size: 0.85rem; color: #1e2329; text-transform: uppercase; letter-spacing: 1px; padding: 5px 15px; background: #f9f9f9; border-bottom: 1px solid #eee; }
  .back-btn { background: none; border: none; color: #666; cursor: pointer; font-size: 0.9rem; padding: 5px 0; transition: 0.2s; margin-bottom: 15px; }
  .add-effect-section { margin-top: 30px; padding: 0 10px; margin-bottom: 50px; }
  .selector-item { display: flex; justify-content: space-between; align-items: center; width: 100%; }
  .item-name { font-weight: 500; }
  .item-attr { color: #8a7a4a; font-size: 0.75rem; font-style: italic; }
  :deep(.btn-toggle) { height: 50px; font-size: 1rem; transition: all 0.2s ease; background-color: #fffdf5; }
  :deep(.btn-toggle:hover) { background-color: #f5eedc; border-style: solid; color: #5d4037; }
  .effect-entry { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; transition: transform 0.2s; }
  .effect-main-info { flex: 1; }
  .delete-row-btn { background: none; border: none; font-size: 1.2rem; cursor: pointer; opacity: 0.4; transition: all 0.2s; padding: 10px; }
  .delete-row-btn:hover { opacity: 1; transform: scale(1.2); filter: drop-shadow(0 0 5px rgba(255,0,0,0.2)); }

  /* Кнопка переключения раунда */
  .next-round-btn {
      background-color: #5d4037;
      color: #fffdf5;
      border: 1px solid #dccc94;
      padding: 6px 12px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: bold;
      font-size: 0.85rem;
      margin-bottom: 15px;
      transition: all 0.2s;
  }
  .next-round-btn:hover {
      background-color: #8a7a4a;
      box-shadow: 0 2px 5px rgba(0,0,0,0.15);
  }

  /* Контейнер для счетчика раундов внутри строки */
  .rounds-badge-wrapper {
      display: flex;
      align-items: center;
      gap: 2px;
      background: #fdfaf0;
      border: 1px solid #dccc94;
      border-radius: 4px;
      padding: 2px 4px;
      height: 24px;
  }

  /* Сам инпут для ввода цифры */
  .rounds-counter-input {
      width: 28px;
      border: none;
      background: transparent;
      text-align: center;
      font-weight: bold;
      color: #8a7a4a;
      font-size: 0.85rem;
  }
  /* Убираем стрелочки спиннера у инпута */
  .rounds-counter-input::-webkit-outer-spin-button,
  .rounds-counter-input::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
  }
  .rounds-counter-input:focus {
      outline: none;
  }

  .rounds-label {
      font-size: 0.75rem;
      color: #999;
      padding-right: 2px;
      user-select: none;
  }
</style>