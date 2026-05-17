
import { defineStore } from 'pinia'
import { rollsApi } from '@/api'

const useRollsStore = defineStore('rolls', {
  state: () => ({
    rolls: [],
  }),

  actions: {

    async getRolls(token, chatId) {
      const response = await rollsApi.getRolls(chatId, 50, token)

      console.log(response.data)

      this.rolls = response.data
    },

    async createRoll(data, token) {
      console.log(`Привет из хранилища`)

      const response = await rollsApi.createRoll(data, token)
      
      console.log(response.data)

      this.rolls.push(response.data)

      return response.data
    },
  },

  persist: {
    enabled: true,
    strategies: [
      {
        key: 'roll-store', 
        storage: localStorage,
      }
  ]}

})

export default useRollsStore