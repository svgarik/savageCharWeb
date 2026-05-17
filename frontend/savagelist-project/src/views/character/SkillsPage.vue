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
        charStore.updateSkillLevel(skill.id, newValue, token.value)
    };

    const updateSkillBonus = async (skill, delta) => {
        console.log(skill)
        const newBonus = skill.bonus + delta;
        console.log(`API Trigger: Изменение бонуса навыка ${skill.id} на ${newBonus}`);
        charStore.updateSkillBonus(skill.id, delta, token.value)
    };

    onMounted(async () => {
        if (skillsStore.skills.length === 0) {
            await skillsStore.getSkills(token.value);
        }
    });

    const ATTRIBUTES_LIST = [
      { key: 'agility', label: 'Ловкость (Agility)', bonusKey: 'agilityBonus' },
      { key: 'smarts', label: 'Смекалка (Smarts)', bonusKey: 'smartsBonus' },
      { key: 'spirit', label: 'Характер (Spirit)', bonusKey: 'spiritBonus' },
      { key: 'strenght', label: 'Сила (Strength)', bonusKey: 'strenghtBonus' },
      { key: 'vigor', label: 'Выносливость (Vigor)', bonusKey: 'vigorBonus' },
    ];

    const updateAttrValue = (attrKey, newVal) => {
        console.log(`Attribute ${attrKey} updated to ${newVal}`);
        charStore.updateAttrValue(attrKey, newVal, token.value)
    };

    const updateAttrBonus = (bonusKey, delta) => {
        charStore.updateAttrBonus(bonusKey, delta, token.value)
        console.log(`Bonus ${bonusKey} updated to ${char.value[bonusKey]}`);
    };

    const goBack = () => {
        router.push({ name: 'skills' });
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
                    <div class="search-wrapper">
                        <input v-model="searchQuery" type="text" placeholder="Поиск навыка..." class="search-input" />
                    </div>
                </div>

                <div class="list-items">
                  <div v-for="attr in ATTRIBUTES_LIST" :key="attr.key" class="attribute-section">
      
                    <!-- ПЛАШКА ХАРАКТЕРИСТИКИ (как заголовок группы) -->
                    <SkillItem 
                      :name="attr.label"
                      :level="char[attr.key]"
                      :bonus="char[attr.bonusKey]"
                      class="attribute-master-row"
                      :is-attribute="true"
                      
                      @update-level="(newVal) => updateAttrValue(attr.key, newVal)"
                      @inc-bonus="updateAttrBonus(attr.bonusKey, 1)"
                      @dec-bonus="updateAttrBonus(attr.bonusKey, -1)"
                    />
                  
                    <!-- СПИСОК НАВЫКОВ ЭТОЙ ХАРАКТЕРИСТИКИ -->
                    <div class="skills-sub-list">
                      <SkillItem 
                        v-for="skill in groupedSkills[attr.key]"
                        :key="skill.id" 
                        :name="skill.name"
                        :level="skill.level"
                        :bonus="skill.bonus"
                        :is-selected="selectedSkill?.id === skill.id"
                        :is-attribute="false"
                        
                        @select="selectedSkill = skill"
                        @update-level="(newVal) => updateSkillLevel(skill, newVal)"
                        @inc-bonus="updateSkillBonus(skill, 1)"
                        @dec-bonus="updateSkillBonus(skill, -1)"
                        @delete="handleDeleteSkill(skill.id)"
                      />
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
</style>