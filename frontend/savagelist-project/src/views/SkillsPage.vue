<script setup>
  import { onMounted, ref, computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useRouter } from 'vue-router';
  import BaseLayout from '@/layouts/BaseLayout.vue';
  import SkillItem from '@/components/skills/SkillItem.vue';
  import SkillDetail from '@/components/skills/SkillDetail.vue';
  import SkillForm from '@/components/skills/SkillForm.vue';
  import useSkillsStore from '@/stores/skills';
  import useUserStore from '@/stores/user';
  import { useCurrentCharacterStore } from '@/stores/currentCharacter';

  const router = useRouter();
  const userStore = useUserStore()
  const { token } = storeToRefs(userStore)

  const skillsStore = useSkillsStore();

  const currentCharacterStore = useCurrentCharacterStore();

  const selectedSkill = ref(null);
  const isCreating = ref(false);
  const isEditing = ref(false);

  const selectSkill = (skill) => {
    selectedSkill.value = skill;
    isCreating.value = false;
    isEditing.value = false;
    console.log(skill)
  };

  const startCreating = () => {
    selectedSkill.value = null;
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
      selectedSkill.value = await skillsStore.updateSkill(data, token.value);
    } else {
      selectedSkill.value = await skillsStore.createSkill(data, token.value);
    }
    isCreating.value = false;
    isEditing.value = false;
  };

  const handleDelete = async (id) => {
    if (confirm('Удалить этот навык?')) {
        await skillsStore.deleteSkill(id, token.value);
        selectedSkill.value = null;
    }
  }

  const attributeLabels = {
      agility: 'Ловкость (Agility)',
      smarts: 'Смекалка (Smarts)',
      spirit: 'Характер (Spirit)',
      strenght: 'Сила (Strength)',
      vigor: 'Выносливость (Vigor)'
  };

  const searchQuery = ref('');

  const groupedSkills = computed(() => {
    const groups = {};
    const query = searchQuery.value.toLowerCase().trim();

    const filtered = skillsStore.skills.filter(skill => {
      const name = skill?.name || ''; 
  
      return name.toLowerCase().includes(query);
    });
    
    filtered.forEach(skill => {
      const attr = skill.attribute || 'other';
      if (!groups[attr]) {
        groups[attr] = [];
      }
      groups[attr].push(skill);
    });

    return groups
  });

  onMounted(async () => {
    await skillsStore.getSkills(token.value);
  });

  const goToChar = () => {
    router.push({ name: 'character-skills', params: { id: currentCharacterStore.character.id } });
  };

</script>

<template>
  <BaseLayout>
    <div class="skills-page">
      <div :class="['skills-layout', { 'is-split': selectedSkill || isCreating }]">
        
        <!-- ЛЕВАЯ КОЛОНКА: Список и поиск -->
        <div class="skills-list-container">
          <div class="list-header">
            <button v-if="currentCharacterStore.selectedId" @click="goToChar" class="back-btn">← К списку навыков персонажа</button>
            <h1>Навыки</h1>
            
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
            <div v-for="(skills, attrKey) in groupedSkills" :key="attrKey" class="attribute-group">
              <h3 class="attribute-title">{{ attributeLabels[attrKey] || 'Прочее' }}</h3>
              <SkillItem 
                v-for="skill in skills" 
                :key="skill.id" 
                :name="skill.name"
                :class="{ 'is-selected': selectedSkill?.id === skill.id }"
                @select="selectSkill(skill)"
              />
            </div>
            
            <div v-if="Object.keys(groupedSkills).length === 0" class="no-results">
              Ничего не найдено
            </div>
          </div>

          <button class="add-skill-btn" @click="startCreating">
            <span class="plus-icon">+</span>
            Создать новый навык
          </button>
        </div>

        <!-- ПРАВАЯ КОЛОНКА: Форма или Детали -->
        <div class="skills-detail-container">
          <SkillForm 
            v-if="isCreating || isEditing"
            :initialData="isEditing ? selectedSkill : null"
            @cancel="cancelSubmit"
            @submit="handleSubmit"
          />

          <SkillDetail 
            v-else-if="selectedSkill" 
            :title="selectedSkill.name"
            :description="selectedSkill.description" 
            @hide="selectedSkill = null"
            @edit="startEditing"
            @delete="handleDelete(selectedSkill.id)"
          />
        </div>

      </div>
    </div>
  </BaseLayout>
</template>

<style scoped>
    .skills-page {
      max-width: 1200px;
      margin: 0 auto;
    }
    .skills-layout {
      display: flex;
      gap: 40px; 
      min-height: 400px;
      transition: all 0.3s ease;
    }
    .skills-list-container {
      flex: 1; 
      display: flex;
      flex-direction: column;
    }
    .skills-detail-container { 
      flex: 0;
      width: 0;
      opacity: 0;
      transition: all 0.3s ease;
      overflow: hidden;
    }

    .skills-layout.is-split .skills-detail-container {
        flex: 1;
        width: auto;
        opacity: 1;
    }

    .add-skill-btn {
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

    .add-skill-btn:hover {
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