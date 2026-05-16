
import { defineStore } from 'pinia'
import { charactersApi } from '@/api'

const useCharactersStore = defineStore('characters', {
  state: () => ({
    characters: [],
    lastUpdated: null,
    ttl: 15 * 60 * 1000
  }),

  getters: {
    charactersCount: (state) => state.characters.length,
  },

  actions: {

    async getCharacters(token) {

      const now = Date.now()

      // if (this.characters.length > 0 && this.lastUpdated && (now - this.lastUpdated < this.ttl)) {
      //   console.log('Навыки уже есть в сторе, пропускаем загрузку');
      //   return; 
      // }

      const response = await charactersApi.getCharacters(token)

      console.log(response.data)

      this.characters = response.data

      this.lastUpdated = Date.now();
    },

    async createCharacter(userId, token) {
      console.log(`Привет из хранилища создание персонажа`)
      console.log(`${userId} ${token}`)

      const response = await charactersApi.createCharacter(userId, token)
      
      console.log(response.data)

      this.characters.push(response.data)

      return response.data
    },

    async updateCharacter(data, token) {
      console.log(`Привет из хранилища`)

      const response = await charactersApi.updateCharacter(data, token)
      
      const index = this.characters.findIndex(character => character.id === response.data.id);

      if (index !== -1) {
        this.characters[index] = response.data;
        console.log('Навык успешно обновлен в сторе:', this.characters[index]);
        return response.data
      } else {
        console.error('Навык для обновления не найден в локальном списке');
      }
    },

    async deleteCharacter(id, token) {
      console.log(`Привет из хранилища, удаление ${id}`)

      const response = await charactersApi.deleteCharacter(id, token)
      console.log(response)


      this.characters = this.characters.filter(character => character.id !== id);
    
      console.log(response.data)
    },
  },

  persist: {
    enabled: true,
    strategies: [
      {
        key: 'character-store', 
        storage: localStorage,
      }
  ]}

})

export default useCharactersStore