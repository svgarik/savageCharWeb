import axios from 'axios'


const authURL = 'http://localhost:3001/users/api/auth'
const usersURL = 'http://localhost:3001/users/api/users'
const skillsURL = 'http://localhost:3003/characters/api/skills'
const edgesURL = 'http://localhost:3003/characters/api/edges'
const effectsURL = 'http://localhost:3003/characters/api/effects'
const conditionsURL = 'http://localhost:3003/characters/api/conditions'
const itemsURL = 'http://localhost:3003/characters/api/items'
const racesURL = 'http://localhost:3003/characters/api/races'
const charactersURL = 'http://localhost:3003/characters/api/characters'
const rollsURL = 'http://localhost:3004/chat/api/rolls'
const graphsURL = 'http://localhost:3005/mod/api/graphs'


const authInstance = axios.create({
    baseURL: authURL
})
const userInstance = axios.create({
    baseURL: usersURL
})
const skillsInstance = axios.create({
    baseURL: skillsURL
})
const edgesInstance = axios.create({
    baseURL: edgesURL
})
const effectsInstance = axios.create({
    baseURL: effectsURL
})
const conditionsInstance = axios.create({
    baseURL: conditionsURL
})
const itemsInstance = axios.create({
    baseURL: itemsURL
})
const racesInstance = axios.create({
    baseURL: racesURL
})
const charactersInstance = axios.create({
    baseURL: charactersURL
})
const rollsInstance = axios.create({
    baseURL: rollsURL
})
const graphsInstance = axios.create({
    baseURL: graphsURL
})


export {
    authInstance,
    userInstance,
    skillsInstance,
    edgesInstance,
    effectsInstance,
    conditionsInstance,
    itemsInstance,
    racesInstance,
    charactersInstance,
    rollsInstance,
    graphsInstance
}