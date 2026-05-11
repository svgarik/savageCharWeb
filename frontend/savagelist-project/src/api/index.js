import { authInstance, userInstance, skillsInstance, edgesInstance, effectsInstance, conditionsInstance } from "@/api/instances"
import AuthApi from "@/api/auth"
import UsersApi from "@/api/users"
import SkillsApi from "@/api/skills"
import EdgesApi from "./edge"
import EffectsApi from "./effects"
import ConditionsApi from "./conditions"

const authApi = new AuthApi(authInstance)
const usersApi = new UsersApi(userInstance)
const skillsApi = new SkillsApi(skillsInstance)
const edgesApi = new EdgesApi(edgesInstance)
const effectsApi = new EffectsApi(effectsInstance)
const conditionsApi = new ConditionsApi(conditionsInstance)

export {
    authApi,
    usersApi,
    skillsApi,
    edgesApi,
    effectsApi,
    conditionsApi
}