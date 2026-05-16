class ItemsApi {
    constructor(instance) {
        this.API = instance
    }

    createItem = async (data, authToken) => {
        return this.API({
            method: "POST",
            url: '/create',
            data,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    updateItem = async (data, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/update/${data.id}`,
            data,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    getItems = async (authToken) => {
        return this.API({
            method: "GET",
            url: `/witheffects`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    deleteItem = async (id, authToken) => {
        return this.API({
            method: "DELETE",
            url: `/delete/${id}`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    deleteEffects = async (id, ids, authToken) => {
        return this.API({
            method: "POST",
            url: `/effects/delete/`,
            data: {
                entityId: id,
                effectsId: ids
            },
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    giveEffects = async (id, ids, authToken) => {
        return this.API({
            method: "POST",
            url: `/effects/give`,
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

export default ItemsApi