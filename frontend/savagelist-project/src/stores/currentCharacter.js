import { defineStore } from 'pinia';
import { charactersApi, skillsApi } from '@/api'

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

    async updateCharacter(data, token) {
      if (!this.character) return;
      await charactersApi.updateCharacter(this.character.id, data, token)
      const response = await charactersApi.getCharacter(this.character.id, token)
      this.character = response.data
    },

    async updateCharacterAdvances(characterId, advancesArray, token) {
      console.log(`[API Stub] Сохранение истории повышений для чара ${characterId}`, advancesArray);

      try {
        const response = await charactersApi.updateCharacterAdvances(this.character.id, advancesArray, token)
        if (this.character && this.character.id === characterId) {
          this.character.advances = response.data;
        }
        console.log(`История повышений для персонажа ${characterId} успешно обновлена!`);
      } catch (error) {
        console.error('Ошибка при обновлении истории повышений:', error);
      }
    },

    async updateSkillLevel(id, level, token) {
      if (!this.character) return;
  
      const skill = this.character.skills.find(s => s.id === id);
      const previousValue = skill.level
      
      if (skill) {
        skill.level = level;
        try {
          await charactersApi.setSkillLevel(id, level, token)
        } catch (error) {
          skill.level = previousValue;
        }

      } else {
        console.warn(`Навык с id ${id} не найден`);
      }
    },

    async updateSkillBonus(id, delta, token) {
      if (!this.character) return;
  
      const skill = this.character.skills.find(s => s.id === id);
      const previousValue = skill.bonus

      if (skill) {
        skill.bonus += delta;
        try {
          await charactersApi.setSkillBonus(id, skill.bonus, token)
        } catch (error) {
          console.log(error)
          skill.bonus = previousValue;
        }
      } else {
        console.warn(`Навык с id ${id} не найден`);
      }      
    },
    
    async updateAttrValue(attrKey, newVal, token) {
      if (!this.character) return;
      const previousValue = this.character[attrKey]
      this.character[attrKey] = newVal;
      try {
        await charactersApi.updateCharacter(
        this.character.id,
        {
          [attrKey]: newVal
        }, token)
      } catch (error) {
        this.character[attrKey] = previousValue;
      }
    },

    async updateAttrBonus(bonusKey, delta, token) {
      if (!this.character) return;
      const previousValue = this.character[bonusKey]
      this.character[bonusKey] += delta;
      try {
        await charactersApi.updateCharacter(
        this.character.id,
        {
          [bonusKey]: this.character[bonusKey]
        }, token)
      } catch (error) {
        this.character[bonusKey] = previousValue;
      }
    },

    async giveSkill(id, token) {
      if (!this.character) return;

      try {
        const response = await charactersApi.giveSkills(this.character.id, [id], token)
        const skill = response.data[0]
        this.character.skills.push(skill)
        return skill
      } catch (error) {
        console.log(`Ошибка при добавлении скилла ${id}`)
      }
    },

    async removeSkill(id, token) {
        const skillIndex = this.character.skills.findIndex(s => s.id === id);
        const skill = this.character.skills[skillIndex]

        if (skillIndex !== -1) {
            this.character.skills.splice(skillIndex, 1);
            try {
              await charactersApi.deleteSkills([id], token)
            } catch (error) {
              this.character.skills.push(skill)
            }
        }
    },

    async updateValue(field, delta, token) {
      if (!this.character) return;
      
      const previousValue =  this.character[field]
      this.character[field] += delta;
      try {
        await charactersApi.updateCharacter(
        this.character.id,
        {
          [field]: this.character[field]
        }, token)
      } catch (error) {
        console.log(`Ошибка при обновлении поля ${field}`)
        console.log(error)
        this.character[field] = previousValue;
      }
    },

    async updateShaken(token) {
      if (!this.character) return;
      this.character.isShaken = !this.character.isShaken
      try {
        await charactersApi.updateCharacter(
        this.character.id,
        {
          isShaken: this.character.isShaken
        }, token)
      } catch (error) {
        console.log(`Ошибка при обновлении поля isShaken`)
        console.log(error)
        this.character.isShaken = !this.character.isShaken
      }
    },

    async updateCondition(field, delta, maxField, token) {
      if (!this.character) return;
      const current = this.character[field]
      const max = this.character[maxField]
      
      const newValue = current + delta;
      if (newValue >= 0 && newValue <= max) {

        const previousValue =  this.character[field]
        this.character[field] = newValue;

        try {
          await charactersApi.updateCharacter(
          this.character.id,
          {
            [field]: this.character[field]
          }, token)
        } catch (error) {
          console.log(`Ошибка при обновлении поля ${field}`)
          console.log(error)
          this.character[field] = previousValue;
        }

      }
    },

    giveEdge(id, token) {
      if (!this.character) return;
      const edge = {
          id: Date.now(),
          edgeId: id,
          active: true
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

    giveItem(id, token) {
      if (!this.character) return;
      const item = {
          id: Date.now(),
          itemId: id,
          quantity: 1,
          status: "moving"
        }
      this.character.items.push(item)

      return item
    },

    removeItem(id, token) {
        const itemIndex = this.character.items.findIndex(s => s.itemId === id);
        
        console.log(this.character.items, "itemIndex", id)

        if (itemIndex !== -1) {
            this.character.items.splice(itemIndex, 1);
          
            // 5. Вызываем метод API через стор
            // await charStore.removeItem(itemId);
        }
    },

    quantityChange(itemId, value, token) {
      const item = this.character?.items?.find(i => i.itemId === itemId);
      
      if (!item) return;

      const previousValue = item.quantity;

      item.quantity = value;

      try {
        console.log(`Количество предмета ${itemId} успешно изменено на ${value}`);
      } catch (error) {
        console.error('Ошибка при изменении количества предмета:', error);
        item.quantity = previousValue;
      }
    },

    async statusChange(itemId, value, token) {
      const item = this.character?.items?.find(i => i.itemId === itemId);
      if (!item) return;

      console.log(item)

      const previousValue = item.quantity;

      item.status = value;

      try {
        console.log(`Количество предмета ${itemId} успешно изменено на ${value}`);
      } catch (error) {
        console.error('Ошибка при изменении количества предмета:', error);
        item.status = previousValue;
      }
    },

    giveEffect(id, token) {
      if (!this.character) return;
      const effect = {
          id: Date.now(),
          effectId: id,
          active: true
        }
      this.character.effects.push(effect)

      return effect
    },

    removeEffect(id, token) {
        const effectIndex = this.character.effects.findIndex(s => s.effectId === id);
        
        console.log(this.character.effects, "effectIndex", id)

        if (effectIndex !== -1) {
            this.character.effects.splice(effectIndex, 1);
          
            // 5. Вызываем метод API через стор
            // await charStore.removeEffect(effectId);
        }
    },

    async toggleEdgeActive(instanceId, nextActiveState, token) {
      console.log(`[API Stub] Переключение Edge (ID связующей строки: ${instanceId}) -> Активен: ${nextActiveState}`);
  
      if (!this.character || !this.character.edges) return;

      // Ищем конкретное преимущество по id строки связи (instanceId)
      const edgeInstance = this.character.edges.find(e => e.id === instanceId);
      
      if (edgeInstance) {
        edgeInstance.active = nextActiveState;
      } else {
        console.warn(`[Store Warning] Не удалось найти Edge с instanceId: ${instanceId}`);
      }
    },
    
    async toggleEffectActive(instanceId, nextActiveState, token) {
      console.log(`[API Stub] Переключение Effect (ID связующей строки: ${instanceId}) -> Активен: ${nextActiveState}`);
  
      // Проверяем существование персонажа и массива эффектов
      if (!this.character || !this.character.effects) return;

      // Ищем конкретный личный эффект по id строки связи (instanceId)
      const effectInstance = this.character.effects.find(e => e.id === instanceId);
      
      if (effectInstance) {
        // Включаем/выключаем эффект локально
        effectInstance.active = nextActiveState;
      } else {
        console.warn(`[Store Warning] Не удалось найти Effect с instanceId: ${instanceId}`);
      }
    }
  }
});