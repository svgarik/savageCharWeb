
import { defineStore } from 'pinia'
import { skillsApi } from '@/api'

const useSkillsStore = defineStore('skills', {
  state: () => ({
    skills: [],
    lastUpdated: null,
    ttl: 15 * 60 * 1000
  }),

  getters: {
    skillsCount: (state) => state.skills.length,
  },

  actions: {

    async getSkills(token) {

      const now = Date.now()

      // if (this.skills.length > 0 && this.lastUpdated && (now - this.lastUpdated < this.ttl)) {
      //   console.log('Навыки уже есть в сторе, пропускаем загрузку');
      //   return; 
      // }

      const response = await skillsApi.getSkills(token)

      console.log(response.data)

      this.skills = response.data

      this.lastUpdated = Date.now();
    },

    async createSkill(data, token) {
      console.log(`Привет из хранилища`)

      const response = await skillsApi.createSkill(data, token)
      
      console.log(response.data)

      this.skills.push(response.data)

      return response.data
    },

    async updateSkill(data, token) {
      console.log(`Привет из хранилища`)

      const response = await skillsApi.updateSkill(data, token)
      
      const index = this.skills.findIndex(skill => skill.id === response.data.id);

      if (index !== -1) {
        this.skills[index] = response.data;
        console.log('Навык успешно обновлен в сторе:', this.skills[index]);
        return response.data
      } else {
        console.error('Навык для обновления не найден в локальном списке');
      }
    },

    async deleteSkill(id, token) {
      console.log(`Привет из хранилища, удаление ${id}`)

      const response = await skillsApi.deleteSkill(id, token)
      console.log(response)


      this.skills = this.skills.filter(skill => skill.id !== id);
    
      console.log(response.data)
    },
  },

  persist: {
    enabled: true,
    strategies: [
      {
        key: 'skill-store', 
        storage: localStorage,
      }
  ]}

})

export default useSkillsStore