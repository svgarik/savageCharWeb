<script setup>
  import { onMounted, ref, computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import BaseLayout from '@/layouts/BaseLayout.vue';
  import CharacterItem from '@/components/characters/CharacterItem.vue';
  import useCharactersStore from '@/stores/characters';
  import useUserStore from '@/stores/user';
  import { useCurrentCharacterStore } from '@/stores/currentCharacter';
  import { useRouter } from 'vue-router';

  const userStore = useUserStore()
  const { token } = storeToRefs(userStore)
  const router = useRouter();

  const charactersStore = useCharactersStore();
  const currentCharacterStore = useCurrentCharacterStore();

  const searchQuery = ref('');

  const filteredCharacters = computed(() => {
      const query = searchQuery.value.toLowerCase().trim();

      const filtered = charactersStore.characters.filter(char => {
          return char.name.toLowerCase().includes(query);
      });

      return filtered;
  });

  const addCharacter = () => {
    charactersStore.createCharacter(userStore.id, token.value)
  }

  const isDeleteModalOpen = ref(false);
  const characterToDelete = ref(null);

  const confirmDelete = (character) => {
    characterToDelete.value = character;
    isDeleteModalOpen.value = true;
  };

  const handleDelete = async () => {
    if (characterToDelete.value) {
      await charactersStore.deleteCharacter(characterToDelete.value.id, token.value);
      isDeleteModalOpen.value = false;
      characterToDelete.value = null;
    }
  };

  onMounted(async () => {
    await charactersStore.getCharacters(token.value);
  });

  const selectChar = (id) => {
    currentCharacterStore.setCharacter(id);
    router.push({ name: 'character-character', params: { id } });
  };
</script>

<template>
  <BaseLayout>
    <div class="characters-page">
      <div :class="['characters-layout']">
        
        <!-- ЛЕВАЯ КОЛОНКА: Список и поиск -->
        <div class="characters-list-container">
          <div class="list-header">
            <h1>Персонажи</h1>
            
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
            <div 
              v-for="character in filteredCharacters" 
              :key="character.id" 
              class="character-entry"
            >
              <CharacterItem 
                :name="character.name || 'Без имени'"
                class="character-main-info"
                @select="selectChar(character.id)"
              />
              <button 
                class="delete-row-btn" 
                @click.stop="confirmDelete(character)"
                title="Удалить персонажа"
              >
                🗑️
              </button>
            </div>
            
            <div v-if="filteredCharacters.length === 0" class="no-results">
              Ничего не найдено
            </div>
          </div>

          <button class="add-character-btn" @click="addCharacter">
            <span class="plus-icon">+</span>
            Создать нового персонажа
          </button>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div v-if="isDeleteModalOpen" class="modal-overlay" @click.self="isDeleteModalOpen = false">
        <div class="confirm-modal">
          <div class="confirm-header">
            <h2>Удалить персонажа?</h2>
          </div>
          <div class="confirm-body">
            <p>Вы собираетесь удалить персонажа <strong>{{ characterToDelete?.name }}</strong>.</p>
            <p class="warning-text">Это действие необратимо и удалит всю связанную информацию!</p>
          </div>
          <div class="confirm-actions">
            <button class="btn-cancel" @click="isDeleteModalOpen = false">Отмена</button>
            <button class="btn-confirm-delete" @click="handleDelete">Да, удалить</button>
          </div>
        </div>
      </div>
    </Teleport>

  </BaseLayout>
</template>

<style scoped>
    .characters-page {
      max-width: 1200px;
      margin: 0 auto;
    }
    .characters-layout {
      display: flex;
      gap: 40px; 
      min-height: 400px;
      transition: all 0.3s ease;
    }
    .characters-list-container {
      flex: 1; 
      display: flex;
      flex-direction: column;
    }
    .characters-detail-container { 
      flex: 0;
      width: 0;
      opacity: 0;
      transition: all 0.3s ease;
      overflow: hidden;
    }

    .characters-layout.is-split .characters-detail-container {
        flex: 1;
        width: auto;
        opacity: 1;
    }

    .add-character-btn {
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

    .add-character-btn:hover {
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
    /* Строка персонажа */
    .character-entry {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
      transition: transform 0.2s;
    }

    .character-main-info {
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

  /* Стили модального окна */
  .modal-overlay {
    position: fixed;
    top: 0; left: 0;
    width: 100%; height: 100%;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  }

  .confirm-modal {
    background: #fffdf5; /* Твой цвет пергамента */
    border: 2px solid #dccc94;
    border-radius: 12px;
    width: 90%;
    max-width: 400px;
    padding: 25px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.3);
  }

  .confirm-header h2 {
    margin: 0 0 15px 0;
    color: #8a7a4a;
    font-size: 1.4rem;
  }

  .warning-text {
    color: #d9534f;
    font-weight: bold;
    font-size: 0.9rem;
    margin-top: 10px;
  }

  .confirm-actions {
    display: flex;
    gap: 15px;
    margin-top: 25px;
  }

  .btn-confirm-delete {
    flex: 1;
    background: #d9534f;
    color: white;
    border: none;
    padding: 12px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: bold;
  }

  .btn-confirm-delete:hover {
    background: #c9302c;
  }

  .btn-cancel {
    flex: 1; /* Чтобы обе кнопки были одинаковой ширины */
    background: white;
    border: 1px solid #dccc94; /* Под цвет золотистой рамки модалки */
    color: #8a7a4a;
    padding: 12px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: bold;
    transition: all 0.2s;
    font-family: inherit;
  }

  .btn-cancel:hover {
    background: #fdfaf3;
    border-color: #8a7a4a;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  }
</style>