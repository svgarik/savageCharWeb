import axios from 'axios'


const authURL = 'http://localhost:3001/users/api/auth'
const usersURL = 'http://localhost:3001/users/api/users'
const skillsURL = 'http://localhost:3003/characters/api/skills'
const edgesURL = 'http://localhost:3003/characters/api/edges'
const effectsURL = 'http://localhost:3003/characters/api/effects'
const conditionsURL = 'http://localhost:3003/characters/api/effects'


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


export {
    authInstance,
    userInstance,
    skillsInstance,
    edgesInstance,
    effectsInstance,
    conditionsInstance
}