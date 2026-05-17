class СharactersApi {
    constructor(instance) {
        this.API = instance
    }

    createCharacter = async (userId, authToken) => {
        return this.API({
            method: "POST",
            url: '/create',
            data: {
                playerId: userId,
                isWildCard: true
            },
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    updateCharacter = async (charId, data, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/update/${charId}`,
            data,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    updateCharacterAdvances = async (charId, data, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/advances/${charId}`,
            data,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    getCharacters = async (authToken) => {
        return this.API({
            method: "GET",
            url: `/`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    getCharacter = async (id, authToken) => {
        return this.API({
            method: "GET",
            url: `/${id}`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    deleteCharacter = async (id, authToken) => {
        return this.API({
            method: "DELETE",
            url: `/delete/${id}`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }
    
    getUniversalEffects = async (id, authToken) => {
        return this.API({
            method: "GET",
            url: `/${id}/effects/universal`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    setSkillLevel = async (skillId, level, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/skills/${skillId}/level/${level}`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    setSkillBonus = async (skillId, bonus, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/skills/${skillId}/bonus/${bonus}`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    giveSkills = async (charId, skills, authToken) => {
        return this.API({
            method: "POST",
            url: `/${charId}/skills`,
            data: skills,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    deleteSkills = async (skills, authToken) => {
        return this.API({
            method: "DELETE",
            url: `/skills/delete`,
            data: skills,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }
}

export default СharactersApi