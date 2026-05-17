class RollsApi {
    constructor(instance) {
        this.API = instance
    }

    createRoll = async (data, authToken) => {
        return this.API({
            method: "POST",
            url: '/create',
            data,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }


    getRolls = async (charId, limit, authToken) => {
        return this.API({
            method: "GET",
            url: `/${charId}/${limit}`,
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        })
    }

}

export default RollsApi