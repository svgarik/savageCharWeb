
import { defineStore } from 'pinia'
import { graphsApi } from '@/api'

const useGraphsStore = defineStore('graphs', {
  state: () => ({
    graphs: [],
  }),

  getters: {
    getStat: (state) => (charId, statKey) => {
      const graph = state.graphs.find(g => g.charId === charId);
      return graph?.stats?.find(s => s.key === statKey) || null;
    }
  },

  actions: {

    async createGraph(charId, token) {
      console.log(`Привет из хранилища`)

      const response = await graphsApi.createGraph(charId, token)
      
      console.log(response.data)

      this.graphs = [response.data]

      return response.data
    },

    async recalculateGraph(charId, changer, value, token) {
      console.log(`Привет из хранилища`)

      const response = await graphsApi.recalculateGraph(charId, changer, value, token)
      
      console.log(response.data)

      this.graphs = [response.data]

      return response.data
    }
  },

  persist: {
    enabled: true,
    strategies: [
      {
        key: 'graph-store', 
        storage: localStorage,
      }
  ]}

})

export default useGraphsStore