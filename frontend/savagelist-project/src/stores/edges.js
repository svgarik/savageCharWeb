
import { defineStore } from 'pinia'
import { edgesApi } from '@/api'

const useEdgesStore = defineStore('edges', {
  state: () => ({
    edges: [],
    lastUpdated: null,
    ttl: 15 * 60 * 1000
  }),

  getters: {
    edgesCount: (state) => state.edges.length,
  },

  actions: {

    async getEdges(token) {

      const now = Date.now()

      // if (this.edges.length > 0 && this.lastUpdated && (now - this.lastUpdated < this.ttl)) {
      //   console.log('Навыки уже есть в сторе, пропускаем загрузку');
      //   return; 
      // }

      const response = await edgesApi.getEdges(token)

      console.log(response.data)

      this.edges = response.data

      this.lastUpdated = Date.now();
    },

    async createEdge(data, token) {
      console.log(`Привет из хранилища`)

      const { effects, ...edgeData } = data;

      const response = await edgesApi.createEdge(edgeData, token)

      if (effects.length) {
        await this.giveEffects(token, response.data.id, effects)
      }
      
      console.log(response.data)

      this.edges.push(response.data)

      return response.data
    },

    async updateEdge(data, token) {
      console.log(`Привет из хранилища ${this.edges}`)

      const { effects, ...edgeData } = data;

      const updatingEdge = this.edges.find(edge => edge.id === edgeData.id);
      console.log(updatingEdge)
      if (!updatingEdge) return;
      const currentIds = updatingEdge.effects

      const idsToDelete = currentIds.filter(id => !effects.includes(id));

      console.log(idsToDelete, "idsToDelete", currentIds, effects)

      if (idsToDelete) {
        await this.deleteEffects(token, edgeData.id, idsToDelete)
      }

      if (effects.length) {
        await this.giveEffects(token, edgeData.id, effects)
      }

      const response = await edgesApi.updateEdge(edgeData, token)

      const index = this.edges.findIndex(edge => edge.id === response.data.id);

      if (index !== -1) {
        this.edges[index] = response.data;
        console.log('Навык успешно обновлен в сторе:', this.edges[index]);
        return response.data
      } else {
        console.error('Навык для обновления не найден в локальном списке');
      }
    },

    async deleteEdge(id, token) {
      console.log(`Привет из хранилища, удаление ${id}`)
      
      const response = await edgesApi.deleteEdge(id, token)
      
      this.edges = this.edges.filter(edge => edge.id !== id);
      
      console.log(response.data)
    },

    async deleteEffects(token, id, ids) {

      console.log(`Привет из хранилища, удаление ${ids} из ${id}`)
      const toRemove = Array.isArray(ids) ? ids : [ids];
  
      await edgesApi.deleteEffects(id, toRemove, token);

      const edge = this.edges.find(e => e.id === id);
      if (edge) {
        edge.effects = edge.effects.filter(effectId => !toRemove.includes(effectId));
      } else {
        console.warn(`Edge с id ${id} не найден в хранилище`);
      }
    },

    async giveEffects(token, id, ids) {
      const toAdd = Array.isArray(ids) ? ids : [ids];
  
      await edgesApi.giveEffects(id, toAdd, token);

      const edge = this.edges.find(e => e.id === id);
      if (edge) {
        const combined = [...edge.effects, ...toAdd];
        edge.effects = [...new Set(combined)];
        console.log(edge.effects, "edge.effects")
      } else {
        console.warn(`Edge с id ${id} не найден в хранилище`);
      }
    },

    getEdgeById(id) {
      console.log(`Привет из хранилища, получение эффекта ${id}`)
      
      const edge = this.edges.find(edge => edge.id === id);
      
      console.log(edge)
      
      console.log("Привет из хранилища", edge)

      return edge
    },

  },

  persist: {
    enabled: true,
    strategies: [
      {
        key: 'edge-store', 
        storage: localStorage,
      }
  ]}

})

export default useEdgesStore