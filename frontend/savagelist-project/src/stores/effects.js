
import { defineStore } from 'pinia'
import { effectsApi } from '@/api'
import { conditionsApi } from '@/api'

const useEffectsStore = defineStore('effects', {
  state: () => ({
    effects: [],
    lastUpdated: null,
    ttl: 15 * 60 * 1000
  }),

  getters: {
    effectsCount: (state) => state.effects.length,
  },

  actions: {

    async getEffects(token) {

      const now = Date.now()

      // if (this.effects.length > 0 && this.lastUpdated && (now - this.lastUpdated < this.ttl)) {
      //   console.log('Навыки уже есть в сторе, пропускаем загрузку');
      //   return; 
      // }

      const response = await effectsApi.getEffects(token)

      console.log(response.data)

      this.effects = response.data

      this.lastUpdated = Date.now();
    },

    async updateEffects(token, ids) {

      const now = Date.now()

      // if (this.effects.length > 0 && this.lastUpdated && (now - this.lastUpdated < this.ttl)) {
      //   console.log('Навыки уже есть в сторе, пропускаем загрузку');
      //   return; 
      // }

      if (ids.every(id => this.effects.some(effect => effect.id === id))) {
        console.log('Искомые эффекты уже есть в сторе, пропускаем загрузку');
        return;
      }

      const response = await effectsApi.getEffects(token)

      console.log(response.data)

      this.effects = response.data

      this.lastUpdated = Date.now();
    },

    async createEffect(data, token) {
      console.log(`Привет из хранилища`)

      const responseData = {
        ...data,
        type: "universal",
        isTemp: false
      }
      console.log(responseData)
      const response = await effectsApi.createEffect(responseData, token)
      
      console.log(response.data)

      this.effects.push(response.data)
      return response.data
    },

    async updateEffect(data, token) {
      console.log(`Привет из хранилища updateEffect`)

      const responseData = {
        ...data,
        type: "universal",
        isTemp: false
      }
      console.log(responseData)
      const response = await effectsApi.updateEffect(responseData, token)
      
      const index = this.effects.findIndex(effect => effect.id === response.data.id);

      if (index !== -1) {
        this.effects[index] = response.data;
        console.log('Навык успешно обновлен в сторе:', this.effects[index]);
        return response.data
      } else {
        console.error('Навык для обновления не найден в локальном списке');
      }
    },

    async deleteEffect(id, token) {
      console.log(`Привет из хранилища, удаление ${id}`)

      const response = await effectsApi.deleteEffect(id, token)
      
      this.effects = this.effects.filter(effect => effect.id !== id);
      
      console.log(response.data)
    },

    getEffectById(id) {
      console.log(`Привет из хранилища, получение эффекта ${id}`)
      
      const effect = this.effects.find(effect => effect.id === id);
      
      console.log(effect)
      
      console.log("Привет из хранилища", effect)

      return effect
    },
  },

  persist: {
    enabled: true,
    strategies: [
      {
        key: 'effect-store', 
        storage: localStorage,
      }
  ]}

})

export default useEffectsStore