import { defineStore } from 'pinia';
import { charactersApi } from '@/api'

export const useCurrentCharacterStore = defineStore('character', {
  state: () => ({
    selectedId: null,
    character: null,
    loading: false,
  }),
  actions: {
    async fetchCharacter(token) {
      console.log(this.selectedId, "222")
      if (this.character && this.selectedId === this.character.id) return;
      if (!this.selectedId) return;

      this.loading = true;
      try {
        this.character = await this.getCharacter(this.selectedId, token)
        console.log(this.character)
      } catch (error) {
        console.error("Ошибка загрузки персонажа:", error);
      } finally {
        this.loading = false;
      }
    },
    setCharacter(id) {
      this.selectedId = id;
      console.log(`selected char is ${id}`)
    },
    clearCharacter() {
      this.selectedId = null;
      this.character = null;
    },
    async getCharacter(id, token) {
      const response = await charactersApi.getCharacter(id, token)
      return response.data
    },

    updateSkillLevel(id, level) {
      if (!this.character) return;
  
      const skill = this.character.skills.find(s => s.id === id);
      if (skill) {
        skill.level = level;
      } else {
        console.warn(`Навык с id ${id} не найден`);
      }
    },

    updateSkillBonus(id, delta) {
      if (!this.character) return;
  
      const skill = this.character.skills.find(s => s.id === id);
      if (skill) {
        skill.bonus += delta;
      } else {
        console.warn(`Навык с id ${id} не найден`);
      }      
    },
    
    updateAttrValue(attrKey, newVal) {
      if (!this.character) return;
      this.character[attrKey] = newVal;
    },

    updateAttrBonus(bonusKey, delta) {
      if (!this.character) return;
      this.character[bonusKey] += delta;
    },

    giveSkill(id, token) {
      if (!this.character) return;
      const skill = {
          id: Date.now(),
          skillId: id,
          characterId: this.character.id,
          level: 4,
          bonus: 0
        }
      this.character.skills.push(skill)

      return skill
    },

    removeSkill(id, token) {
        const skillIndex = this.character.skills.findIndex(s => s.id === id);

        if (skillIndex !== -1) {
            this.character.skills.splice(skillIndex, 1);
          
            // 5. Вызываем метод API через стор
            // await charStore.removeSkill(skillId);
        }
    },

    updateValue(field, delta, token) {
      if (!this.character) return;
      this.character[field] += delta
    },

    updateShaken(token) {
      if (!this.character) return;
      this.character.shaken = ! this.character.shaken
    },

    updateCondition(field, delta, maxField, token) {
      if (!this.character) return;
      const current = this.character[field]
      const max = this.character[maxField]
      
      const newValue = current + delta;
      if (newValue >= 0 && newValue <= max) {
        this.character[field] = newValue;
      }
    },

    giveEdge(id, token) {
      if (!this.character) return;
      const edge = {
          id: Date.now(),
          edgeId: id,
        }
      this.character.edges.push(edge)

      return edge
    },

    removeEdge(id, token) {
        const edgeIndex = this.character.edges.findIndex(s => s.edgeId === id);
        
        console.log(this.character.edges, "edgeIndex", id)

        if (edgeIndex !== -1) {
            this.character.edges.splice(edgeIndex, 1);
          
            // 5. Вызываем метод API через стор
            // await charStore.removeEdge(edgeId);
        }
    },


  }
});