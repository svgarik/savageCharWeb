class EffectsApi {
    constructor(instance) {
        this.API = instance
    }

    createEffect = async (data, authToken) => {
        return this.API({
            method: "POST",
            url: '/create',
            data,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    updateEffect = async (data, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/update/${data.id}`,
            data,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    getEffects = async (authToken) => {
        return this.API({
            method: "GET",
            url: `/`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    deleteEffect = async (id, authToken) => {
        return this.API({
            method: "DELETE",
            url: `/delete/${id}`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }
}

export default EffectsApi