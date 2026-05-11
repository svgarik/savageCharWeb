class ConditionsApi {
    constructor(instance) {
        this.API = instance
    }

    createCondition = async (data, authToken) => {
        return this.API({
            method: "POST",
            url: '/create',
            data,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    updateCondition = async (data, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/update/${data.id}`,
            data,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    getConditions = async (authToken) => {
        return this.API({
            method: "GET",
            url: `/`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

    deleteCondition = async (id, authToken) => {
        return this.API({
            method: "DELETE",
            url: `/delete/${id}`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }
}

export default ConditionsApi