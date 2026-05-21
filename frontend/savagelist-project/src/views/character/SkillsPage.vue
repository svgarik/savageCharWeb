<script setup>
    import SecondaryStats from '@/components/currentChar/SecondaryStats.vue';
    import CharacterCondition from '@/components/currentChar/CharacterCondition.vue';

    import { onMounted, ref, computed } from 'vue';
    import { storeToRefs } from 'pinia';
    import { useCurrentCharacterStore } from '@/stores/currentCharacter';
    import { useRouter } from 'vue-router';
    import useSkillsStore from '@/stores/skills';
    import useUserStore from '@/stores/user';

    import SkillDetail from '@/components/skills/SkillDetail.vue';
    import SkillItem from '@/components/currentChar/SkillItem.vue';
    import BaseLayout from '@/layouts/BaseLayout.vue';
    import EntitySelector from '@/components/EntitySelector.vue';

    import DiceRollerModal from '@/components/DiceRollerModal.vue';

    import useGraphsStore from '@/stores/graphs'; 

    const graphsStore = useGraphsStore();

    const normalizeAttrKey = (key) => key === 'strenght' ? 'strength' : key;

    // Хелпер для получения модифицированного значения или отката к базе
    const getModValue = (graphKey, baseValue) => {
      const stat = graphsStore.getStat(char.value?.id, graphKey);
      return stat ? stat.value : baseValue;
    };

    const getModEffects = (graphKey) => {
      const stat = graphsStore.getStat(char.value?.id, graphKey);
      return stat?.effects || [];
    };

    const router = useRouter();
    const charStore = useCurrentCharacterStore();
    const skillsStore = useSkillsStore();
    const userStore = useUserStore();
    const { token } = storeToRefs(userStore);

    const selectedSkill = ref(null);

    const searchQuery = ref('');

    const char = computed(() => charStore.character);

    const existingSkillIds = computed(() => {
      return char.value?.skills.map(s => s.skillId) || [];
    });

    const handleAddNewSkill = async (baseSkill) => {
      console.log(`API Trigger: Добавление нового навыка ${baseSkill.description} (ID: ${baseSkill.id})`);
      charStore.giveSkill(baseSkill.id, token.value)
    };


    const handleDeleteSkill = async (skillId) => {
        // 1. Спрашиваем подтверждение (опционально, но полезно)
        if (!confirm('Вы уверены, что хотите удалить этот навык из листа персонажа?')) {
            return;
        }

        console.log(`API Trigger: Удаление навыка с ID ${skillId}`);
        charStore.removeSkill(skillId, token.value)
        if (selectedSkill.value?.id === skillId) {
            selectedSkill.value = null;
        }
    };

    const characterSkillsFull = computed(() => {
        if (!char.value || !skillsStore.skills.length) return [];

        return char.value.skills.map(charSkill => {
            const globalInfo = skillsStore.skills.find(s => s.id === charSkill.skillId);
            return {
                ...charSkill,
                name: globalInfo?.name,
                description: globalInfo?.description,
                attribute: globalInfo?.attribute || 'other'
            };
        });
    });

    // 3. Группировка и фильтрация
    const attributeLabels = {
        agility: 'Ловкость',
        smarts: 'Смекалка',
        spirit: 'Характер',
        strenght: 'Сила',
        vigor: 'Выносливость'
    };

    const groupedSkills = computed(() => {
        const groups = {};
        const query = searchQuery.value.toLowerCase().trim();

        const filtered = characterSkillsFull.value.filter(s => 
            s.name.toLowerCase().includes(query)
        );

        filtered.forEach(skill => {
            const attr = skill.attribute;
            if (!groups[attr]) groups[attr] = [];
            groups[attr].push(skill);
        });

        return groups;
    });

    // 4. Заглушки для API
    const updateSkillLevel = async (skill, newValue) => {
        console.log(`API Trigger: Навык ${skill.id} теперь ${newValue}`);
        await charStore.updateSkillLevel(skill.id, newValue, token.value)

        const changerKey = `skill.${skill.name}.value`;
        await graphsStore.recalculateGraph(char.value.id, changerKey, newValue, token.value);
    };

    const updateSkillBonus = async (skill, delta) => {
        console.log(skill)
        const newBonus = skill.bonus + delta;
        console.log(`API Trigger: Изменение бонуса навыка ${skill.id} на ${newBonus}`);
        await charStore.updateSkillBonus(skill.id, delta, token.value)

        const changerKey = `skill.${skill.name}.bonus`;
        await graphsStore.recalculateGraph(char.value.id, changerKey, newBonus, token.value); 
    };

    onMounted(async () => {
        if (skillsStore.skills.length === 0) {
            await skillsStore.getSkills(token.value);
        }
        if (graphsStore.graphs.length === 0 || graphsStore.graphs[0].charId !== charStore.character.id) await racesStore.createGraph(token.value);
    });

    const ATTRIBUTES_LIST = [
      { key: 'agility', label: 'Ловкость (Agility)', bonusKey: 'agilityBonus' },
      { key: 'smarts', label: 'Смекалка (Smarts)', bonusKey: 'smartsBonus' },
      { key: 'spirit', label: 'Характер (Spirit)', bonusKey: 'spiritBonus' },
      { key: 'strenght', label: 'Сила (Strength)', bonusKey: 'strenghtBonus' },
      { key: 'vigor', label: 'Выносливость (Vigor)', bonusKey: 'vigorBonus' },
    ];

    const updateAttrValue = async (attrKey, newVal) => {
        console.log(`Attribute ${attrKey} updated to ${newVal}`);
        await charStore.updateAttrValue(attrKey, newVal, token.value)

        const cleanKey = attrKey === 'strenght' ? 'strength' : attrKey;
        const changerKey = `attribute.${cleanKey}.value`;
        
        await graphsStore.recalculateGraph(char.value.id, changerKey, newVal, token.value);
    };

    const updateAttrBonus = async (bonusKey, delta) => {
        await charStore.updateAttrBonus(bonusKey, delta, token.value)
        console.log(`Bonus ${bonusKey} updated to ${char.value[bonusKey]}`);

        const rawAttr = bonusKey.replace('Bonus', '');
        const cleanKey = rawAttr === 'strenght' ? 'strength' : rawAttr;
        const changerKey = `attribute.${cleanKey}.bonus`;

        const newBonusValue = char.value[bonusKey];
        console.log(`Bonus ${changerKey} updated to ${newBonusValue}`);
        
        await graphsStore.recalculateGraph(char.value.id, changerKey, newBonusValue, token.value);
    };

    const goBack = () => {
        router.push({ name: 'skills' });
    };

    const isRollerOpen = ref(false);
    const rollerConfig = ref({
        title: 'Свободный бросок',
        die: 6,
        bonus: 0,
        includeWild: char.value.isWildCard,
        wildDie: 6
    });

    const openRoller = (title, dieValue, bonusValue = 0, forceDisableWild = false) => {

      const shouldIncludeWild = forceDisableWild ? false : (char.value?.isWildCard ?? true);
      
      // Берем wildDice из персонажа (например 6, 8) или дефолтную 6
      const characterWildDice = char.value?.wildDice || 6;

      rollerConfig.value = {
          title: title,
          die: dieValue || 4,
          bonus: bonusValue,
          includeWild: shouldIncludeWild,
          wildDie: characterWildDice
      };
      isRollerOpen.value = true;
  };

    const rollRunning = () => {
        const runningDie = char.value?.running || 6; 
        // Передаем true четвертым параметром, чтобы выключить Дикую Карту
        openRoller('Бросок Бега 🏃', runningDie, 0, true);
    };

</script>

<template>
  <BaseLayout>

    <div class="skills-page">

        <button @click="goBack" class="back-btn">← К списку всех навыков</button>

            <div class="character-dashboard-panels">
              <SecondaryStats />
              <CharacterCondition />
            </div>

        <div :class="['skills-layout', { 'is-split': selectedSkill }]">
            
            <!-- СПИСОК НАВЫКОВ -->
            <div class="skills-list-container">
                <div class="list-header">
                    <h1>Навыки персонажа</h1>

                    <div class="quick-rolls-bar">
                      <button @click="openRoller('Свободный бросок', 6, 0)" class="quick-roll-btn">Свободный бросок</button>
                      <button @click="rollRunning" class="quick-roll-btn run-btn">Бросить Бег</button>
                    </div>

                    <div class="search-wrapper">
                        <input v-model="searchQuery" type="text" placeholder="Поиск навыка..." class="search-input" />
                    </div>
                </div>

                <div class="list-items">
                  <div v-for="attr in ATTRIBUTES_LIST" :key="attr.key" class="attribute-section">
      
                    <!-- ПЛАШКА ХАРАКТЕРИСТИКИ (как заголовок группы) -->
                    <div class="row-with-roll-btn">
                        <SkillItem 
                          :name="attr.label"
                          :level="getModValue(`attribute.${normalizeAttrKey(attr.key)}.value`, char[attr.key])"
                          :bonus="getModValue(`attribute.${normalizeAttrKey(attr.key)}.bonus`, char[attr.bonusKey])"
                          class="attribute-master-row"
                          :is-attribute="true"
                          
                          @update-level="(newVal) => updateAttrValue(attr.key, newVal)"
                          @inc-bonus="updateAttrBonus(attr.bonusKey, 1)"
                          @dec-bonus="updateAttrBonus(attr.bonusKey, -1)"
                        />
                      <button class="inline-roll-btn attr-roll" @click="openRoller(`Бросок: ${attr.label}`, char[attr.key], char[attr.bonusKey])" title="Бросить характеристику">🎲</button>
                    </div>

                    <div v-if="getModEffects(`attribute.${normalizeAttrKey(attr.key)}.value`).length" class="graph-breakdown-info">
                      (базовое значение кости: d{{ char[attr.key] }}, применённые модификаторы: {{ getModEffects(`attribute.${normalizeAttrKey(attr.key)}.value`).join(', ') }})
                    </div>

                    <div v-if="getModEffects(`attribute.${normalizeAttrKey(attr.key)}.bonus`).length" class="graph-breakdown-info bonus-breakdown">
                      (базовый бонус: {{ char[attr.bonusKey] > 0 ? '+' + char[attr.bonusKey] : char[attr.bonusKey] }}, применённые модификаторы: {{ getModEffects(`attribute.${normalizeAttrKey(attr.key)}.bonus`).join(', ') }})
                    </div>

                    <!-- СПИСОК НАВЫКОВ ЭТОЙ ХАРАКТЕРИСТИКИ -->
                    <div class="skills-sub-list">
                      <div v-for="skill in groupedSkills[attr.key]" :key="skill.id" class="row-with-roll-btn">
                            <SkillItem 
                              :name="skill.name"
                              :level="getModValue(`skill.${skill.name}.value`, skill.level)"
                              :bonus="getModValue(`skill.${skill.name}.bonus`, skill.bonus)"
                              :is-selected="selectedSkill?.id === skill.id"
                              :is-attribute="false"
                              
                              @select="selectedSkill = skill"
                              @update-level="(newVal) => updateSkillLevel(skill, newValue)"
                              @inc-bonus="updateSkillBonus(skill, 1)"
                              @dec-bonus="updateSkillBonus(skill, -1)"
                              @delete="handleDeleteSkill(skill.id)"
                            />
                          <button class="inline-roll-btn" @click="openRoller(`Бросок: ${skill.name}`, skill.level, skill.bonus)" title="Бросить навык">🎲</button>
                          
                          <div v-if="getModEffects(`skill.${skill.name}.value`).length" class="graph-breakdown-info skill-breakdown">
                            (базовый навык: d{{ skill.level }}, применённые модификаторы: {{ getModEffects(`skill.${skill.name}.value`).join(', ') }})
                          </div>

                          <div v-if="getModEffects(`skill.${skill.name}.bonus`).length" class="graph-breakdown-info skill-breakdown bonus-breakdown">
                            (базовый бонус: {{ skill.bonus > 0 ? '+' + skill.bonus : skill.bonus }}, применённые модификаторы: {{ getModEffects(`skill.${skill.name}.bonus`).join(', ') }})
                          </div>
                      </div>
                    </div>
                  </div>
                </div>
            </div>

            <!-- ДЕТАЛИ (ОПИСАНИЕ) -->
            <div class="skills-detail-container">
                <SkillDetail 
                    v-if="selectedSkill" 
                    :title="selectedSkill.name"
                    :description="selectedSkill.description || 'Описание отсутствует'" 
                    @hide="selectedSkill = null"
                    :actionHide=true
                />
            </div>
        </div>

        <div class="add-skill-section">
          <EntitySelector 
            :items="skillsStore.skills" 
            :alreadySelectedIds="existingSkillIds"
            placeholder="Введите название навыка..."
            label="+ Изучить новый навык"
            @select="handleAddNewSkill"
          >
            <template #item="{ item }">
              <div class="selector-item">
                <span class="item-name">{{ item.name }}</span>
                <small class="item-attr">({{ attributeLabels[item.attribute] || item.attribute }})</small>
              </div>
            </template>
          </EntitySelector>
        </div>

    </div>

    <DiceRollerModal 
      v-if="isRollerOpen"
      :title="rollerConfig.title"
      :initial-die="rollerConfig.die"
      :initial-bonus="rollerConfig.bonus"
      :initial-include-wild="rollerConfig.includeWild"
      :initial-wild-die="rollerConfig.wildDie"
      @close="isRollerOpen = false"
    />

  </BaseLayout>
</template>

<style scoped>
.skills-page { max-width: 1200px; margin: 0 auto; padding: 20px; }
.skills-layout { display: flex; gap: 30px; transition: 0.3s; }

.skills-list-container { flex: 1; }
.skills-detail-container { flex: 0; width: 0; opacity: 0; transition: 0.3s; overflow: hidden; }
.skills-layout.is-split .skills-detail-container { flex: 0.8; width: auto; opacity: 1; }

/* Стили строки навыка */
.skill-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 15px;
    background: white;
    border-bottom: 1px solid #eee;
    cursor: pointer;
    transition: 0.2s;
}

.skill-row:hover { background: #fdfaf0; }
.skill-row.is-selected { border-left: 4px solid #dccc94; background: #fdfaf0; }

.skill-info { display: flex; flex-direction: column; }
.skill-name { font-weight: bold; color: #222; }
.skill-value { color: #8a7a4a; font-family: 'Courier New', Courier, monospace; font-weight: bold; }

/* Кнопки управления */
.skill-controls { display: flex; gap: 15px; }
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

.attribute-title {
    margin-top: 20px;
    font-size: 0.9rem;
    color: #1e2329;
    text-transform: uppercase;
    letter-spacing: 1px;
    border-bottom: 2px solid #dccc94;
    padding-bottom: 5px;
}

.search-input {
    width: 100%;
    padding: 10px;
    border: 1px solid #dccc94;
    border-radius: 4px;
    margin-bottom: 20px;
}

.attribute-title {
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
}

.add-skill-section {
  margin-top: 20px;
  padding: 0 10px; /* Чтобы кнопка не прилипала к краям */
  margin-bottom: 50px; /* Отступ снизу страницы */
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

/* Перекрываем стиль кнопки из виджета, если нужно */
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

.character-dashboard-panels {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 25px;
  justify-content: center; /* Вот эта магия отцентрирует блоки */
  align-items: stretch;    /* Выравнивает карточки по высоте, если они в один ряд */
}

.row-with-roll-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
}

.row-with-roll-btn :deep(.skill-item-row), 
.row-with-roll-btn :deep(.attribute-master-row),
.row-with-roll-btn > :first-child {
    flex: 1; /* Растягивает компонент плашки, оставляя место кнопке */
}

.inline-roll-btn {
    background: #fffdf5;
    border: 1px solid #dccc94;
    border-radius: 6px;
    height: 38px;
    width: 38px;
    font-size: 1.2rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

.inline-roll-btn:hover {
    background: #8a7a4a;
    color: white;
    transform: scale(1.05);
}

.inline-roll-btn.attr-roll {
    height: 46px; /* Чуть выше, под стать главной строке атрибута */
    width: 42px;
    background: #fdfaf0;
    font-size: 1.3rem;
}

/* Верхняя панель быстрых бросков */
.quick-rolls-bar {
    display: flex;
    gap: 10px;
    margin-bottom: 15px;
}

.quick-roll-btn {
    background: #fffdf5;
    border: 1px solid #5d4037;
    color: #5d4037;
    padding: 8px 14px;
    border-radius: 4px;
    cursor: pointer;
    font-weight: bold;
    font-size: 0.85rem;
    transition: 0.2s;
}

.quick-roll-btn:hover {
    background: #5d4037;
    color: #fffdf5;
}

.quick-roll-btn.run-btn {
    border-color: #8a7a4a;
    color: #8a7a4a;
}
.quick-roll-btn.run-btn:hover {
    background: #8a7a4a;
    color: white;
}

.graph-breakdown-info {
    font-size: 0.75rem;
    color: #8a7a4a;
    background: #fffdf5;
    padding: 4px 15px;
    border-left: 2px solid #dccc94;
    margin-top: -1px;
    margin-bottom: 8px;
    font-style: italic;
}
.graph-breakdown-info.skill-breakdown {
    margin-left: 15px; /* Сдвиг, чтобы было на уровне подсписка навыков */
}
.graph-breakdown-info.bonus-breakdown {
    border-left-color: #2e7d32; /* Зеленоватый оттенок для бонусов, выглядит аккуратно */
    background: #f4fbf4;
    color: #2e7d32;
}
</style>