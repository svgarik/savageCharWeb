import { defineStore } from 'pinia'
import { racesApi } from '@/api'

const useRacesStore = defineStore('races', {
  state: () => ({
    races: [],
    lastUpdated: null,
    ttl: 15 * 60 * 1000
  }),

  getters: {
    racesCount: (state) => state.races.length,
  },

  actions: {

    async getRaces(token) {

      const now = Date.now()

      // if (this.races.length > 0 && this.lastUpdated && (now - this.lastUpdated < this.ttl)) {
      //   console.log('Навыки уже есть в сторе, пропускаем загрузку');
      //   return; 
      // }

      const response = await racesApi.getRaces(token)

      console.log(response.data)

      this.races = response.data

      this.lastUpdated = Date.now();
    },

    async createRace(data, token) {
      console.log(`Привет из хранилища`)
      console.log(data)

      const { egdes, ...raceData } = data;
      
      const response = await racesApi.createRace(raceData, token)

      if (egdes.length) {
        await this.giveEgdes(token, response.data.id, egdes)
      }
      
      console.log(response.data)

      this.races.push(response.data)

      return response.data
    },

    async updateRace(data, token) {
      console.log(`Привет из хранилища ${this.races}`)
      console.log(`Привет из хранилища ${data}`)

      const { egdes, ...raceData } = data;

      const updatingRace = this.races.find(race => race.id === raceData.id);
      console.log(updatingRace)
      if (!updatingRace) return;
      const currentIds = updatingRace.egdes

      const idsToDelete = currentIds.filter(id => !egdes.includes(id));

      console.log(idsToDelete, "idsToDelete", currentIds, egdes)

      if (idsToDelete) {
        await this.deleteEgdes(token, raceData.id, idsToDelete)
      }

      if (egdes.length) {
        await this.giveEgdes(token, raceData.id, egdes)
      }

      const response = await racesApi.updateRace(raceData, token)

      const index = this.races.findIndex(race => race.id === response.data.id);

      if (index !== -1) {
        this.races[index] = response.data;
        console.log('Навык успешно обновлен в сторе:', this.races[index]);
        return response.data
      } else {
        console.error('Навык для обновления не найден в локальном списке');
      }
    },

    async deleteRace(id, token) {
      console.log(`Привет из хранилища, удаление ${id}`)
      
      const response = await racesApi.deleteRace(id, token)
      
      this.races = this.races.filter(race => race.id !== id);
      
      console.log(response.data)
    },

    async deleteEgdes(token, id, ids) {

      console.log(`Привет из хранилища, удаление ${ids} из ${id}`)
      const toRemove = Array.isArray(ids) ? ids : [ids];
  
      await racesApi.deleteEgdes(id, toRemove, token);

      const race = this.races.find(e => e.id === id);
      if (race) {
        race.egdes = race.egdes.filter(egdeId => !toRemove.includes(egdeId));
      } else {
        console.warn(`Race с id ${id} не найден в хранилище`);
      }
    },

    async giveEgdes(token, id, ids) {
      const toAdd = Array.isArray(ids) ? ids : [ids];
  
      await racesApi.giveEgdes(id, toAdd, token);

      const race = this.races.find(e => e.id === id);
      if (race) {
        const combined = [...race.egdes, ...toAdd];
        race.egdes = [...new Set(combined)];
        console.log(race.egdes, "race.egdes")
      } else {
        console.warn(`Race с id ${id} не найден в хранилище`);
      }
    }

  },

  persist: {
    enabled: true,
    strategies: [
      {
        key: 'race-store', 
        storage: localStorage,
      }
  ]}

})

export default useRacesStore