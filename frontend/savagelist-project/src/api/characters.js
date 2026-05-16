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

    updateCharacter = async (data, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/update/${data.id}`,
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
}

export default СharactersApi