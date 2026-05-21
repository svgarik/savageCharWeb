import { 
    authInstance,
    userInstance,
    skillsInstance,
    edgesInstance,
    effectsInstance,
    conditionsInstance,
    itemsInstance,
    charactersInstance,
    racesInstance,
    rollsInstance,
    graphsInstance
} from "@/api/instances"
import AuthApi from "@/api/auth"
import UsersApi from "@/api/users"
import SkillsApi from "@/api/skills"
import EdgesApi from "./edge"
import EffectsApi from "./effects"
import ConditionsApi from "./conditions"
import ItemsApi from "./items"
import СharactersApi from "./characters"
import RacesApi from "./races"
import RollsApi from "./rolls"
import GraphsApi from "./graphs"

const authApi = new AuthApi(authInstance)
const usersApi = new UsersApi(userInstance)
const skillsApi = new SkillsApi(skillsInstance)
const edgesApi = new EdgesApi(edgesInstance)
const effectsApi = new EffectsApi(effectsInstance)
const conditionsApi = new ConditionsApi(conditionsInstance)
const itemsApi = new ItemsApi(itemsInstance)
const charactersApi = new СharactersApi(charactersInstance)
const racesApi = new RacesApi(racesInstance)
const rollsApi = new RollsApi(rollsInstance)
const graphsApi = new GraphsApi(graphsInstance)

export {
    authApi,
    usersApi,
    skillsApi,
    edgesApi,
    effectsApi,
    conditionsApi,
    itemsApi,
    racesApi,
    charactersApi,
    rollsApi,
    graphsApi
}