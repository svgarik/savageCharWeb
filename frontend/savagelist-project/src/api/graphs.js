class GraphsApi {
    constructor(instance) {
        this.API = instance
    }

    createGraph = async (charId, authToken) => {
        return this.API({
            method: "POST",
            url: `${charId}/create`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }


    recalculateGraph = async (charId, changer, value, authToken) => {
        return this.API({
            method: "PATCH",
            url: `/${charId}/calculate`,
            data: {
                changer,
                value
            },
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

}

export default GraphsApi