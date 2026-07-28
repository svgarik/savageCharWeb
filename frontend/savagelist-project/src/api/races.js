class RacesApi {
    constructor(instance) {
        this.API = instance
    }

    createRace = async (data, authToken) => {
        return this.API({
            method: "POST",
            url: '/create',
            data,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    updateRace = async (data, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/update/${data.id}`,
            data,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    getRaces = async (authToken) => {
        return this.API({
            method: "GET",
            url: `/withedges`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    deleteRace = async (id, authToken) => {
        return this.API({
            method: "DELETE",
            url: `/delete/${id}`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    deleteEdges = async (id, ids, authToken) => {
        return this.API({
            method: "POST",
            url: `/edges/delete/`,
            data: {
                entityId: id,
                effectsId: ids
            },
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    giveEdges = async (id, ids, authToken) => {
        return this.API({
            method: "POST",
            url: `/edges/give`,
            data: {
                entityId: id,
                effectsId: ids
            },
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }
}

export default RacesApi
