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

    giveEdges = async (charId, edges, authToken) => {
        return this.API({
            method: "POST",
            url: `/${charId}/edges`,
            data: edges,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    deleteEdges = async (edges, authToken) => {
        return this.API({
            method: "DELETE",
            url: `/edges/delete`,
            data: edges,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    giveItems = async (charId, items, authToken) => {
        return this.API({
            method: "POST",
            url: `/${charId}/items`,
            data: items,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    deleteItems = async (items, authToken) => {
        return this.API({
            method: "DELETE",
            url: `/items/delete`,
            data: items,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    changeItemStatus = async (itemId, status, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/items/${itemId}/status`,
            data: {
                status: status
            },
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    changeItemQuantity = async (itemId, quantity, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/items/${itemId}/quantity`,
            data: {
                quantity: quantity
            },
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    giveEffects = async (charId, effects, authToken) => {
        return this.API({
            method: "POST",
            url: `/${charId}/effects`,
            data: effects,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    deleteEffects = async (effects, authToken) => {
        return this.API({
            method: "DELETE",
            url: `/effects/delete`,
            data: effects,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    changeEdgeStatus = async (instanceId, status, authToken) => {
        return this.API({
            method: "PATCH", // или PUT, смотря что у тебя на бэке в роутах
            url: `/edges/${instanceId}/status`,
            data: { status },
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    changeEffectStatus = async (instanceId, status, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/effects/${instanceId}/status`,
            data: { status },
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }
}

export default СharactersApi