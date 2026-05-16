
import { defineStore } from 'pinia'
import { itemsApi } from '@/api'

const useItemsStore = defineStore('items', {
  state: () => ({
    items: [],
    lastUpdated: null,
    ttl: 15 * 60 * 1000
  }),

  getters: {
    itemsCount: (state) => state.items.length,
  },

  actions: {

    async getItems(token) {

      const now = Date.now()

      // if (this.items.length > 0 && this.lastUpdated && (now - this.lastUpdated < this.ttl)) {
      //   console.log('Навыки уже есть в сторе, пропускаем загрузку');
      //   return; 
      // }

      const response = await itemsApi.getItems(token)

      console.log(response.data)

      this.items = response.data

      this.lastUpdated = Date.now();
    },

    async createItem(data, token) {
      console.log(`Привет из хранилища`)
      console.log(data)

      const { effects, ...itemData } = data;
      
      if (effects.length) {
        await this.giveEffects(token, itemData.id, effects)
      }
      
      const response = await itemsApi.createItem(itemData, token)
      
      console.log(response.data)

      this.items.push(response.data)

      return response.data
    },

    async updateItem(data, token) {
      console.log(`Привет из хранилища ${this.items}`)
      console.log(`Привет из хранилища ${data}`)

      const { effects, ...itemData } = data;

      const updatingItem = this.items.find(item => item.id === itemData.id);
      console.log(updatingItem)
      if (!updatingItem) return;
      const currentIds = updatingItem.effects

      const idsToDelete = currentIds.filter(id => !effects.includes(id));

      console.log(idsToDelete, "idsToDelete", currentIds, effects)

      if (idsToDelete) {
        await this.deleteEffects(token, itemData.id, idsToDelete)
      }

      if (effects.length) {
        await this.giveEffects(token, itemData.id, effects)
      }

      const response = await itemsApi.updateItem(itemData, token)

      const index = this.items.findIndex(item => item.id === response.data.id);

      if (index !== -1) {
        this.items[index] = response.data;
        console.log('Навык успешно обновлен в сторе:', this.items[index]);
        return response.data
      } else {
        console.error('Навык для обновления не найден в локальном списке');
      }
    },

    async deleteItem(id, token) {
      console.log(`Привет из хранилища, удаление ${id}`)
      
      const response = await itemsApi.deleteItem(id, token)
      
      this.items = this.items.filter(item => item.id !== id);
      
      console.log(response.data)
    },

    async deleteEffects(token, id, ids) {

      console.log(`Привет из хранилища, удаление ${ids} из ${id}`)
      const toRemove = Array.isArray(ids) ? ids : [ids];
  
      await itemsApi.deleteEffects(id, toRemove, token);

      const item = this.items.find(e => e.id === id);
      if (item) {
        item.effects = item.effects.filter(effectId => !toRemove.includes(effectId));
      } else {
        console.warn(`Item с id ${id} не найден в хранилище`);
      }
    },

    async giveEffects(token, id, ids) {
      const toAdd = Array.isArray(ids) ? ids : [ids];
  
      await itemsApi.giveEffects(id, toAdd, token);

      const item = this.items.find(e => e.id === id);
      if (item) {
        const combined = [...item.effects, ...toAdd];
        item.effects = [...new Set(combined)];
        console.log(item.effects, "item.effects")
      } else {
        console.warn(`Item с id ${id} не найден в хранилище`);
      }
    }

  },

  persist: {
    enabled: true,
    strategies: [
      {
        key: 'item-store', 
        storage: localStorage,
      }
  ]}

})

export default useItemsStore