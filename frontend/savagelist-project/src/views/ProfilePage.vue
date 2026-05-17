<script setup>
    import { ref } from 'vue';
    import { storeToRefs } from 'pinia'
    import useUserStore from '@/stores/user'
    import useSkillsStore from '@/stores/skills';
    import BaseLayout from '@/layouts/BaseLayout.vue';
    import UserCard from '@/components/users/UserCard.vue';
    import UserStats from '@/components/users/UserStats.vue';
    import EditProfileModal from '@/components/users/EditProfileModal.vue';
    import useEdgesStore from '@/stores/edges';
    import useItemsStore from '@/stores/items';
    import useEffectsStore from '@/stores/effects';
import useCharactersStore from '@/stores/characters';


    const skillsStore = useSkillsStore();
    const { skillsCount } = storeToRefs(skillsStore)

    const edgesStore = useEdgesStore();
    const { edgesCount } = storeToRefs(edgesStore)

    const itemsStore = useItemsStore();
    const { itemsCount } = storeToRefs(itemsStore)

    const effetcsStore = useEffectsStore();
    const { effectsCount } = storeToRefs(effetcsStore)

    const charactersStore = useCharactersStore();
    const { charactersCount } = storeToRefs(charactersStore)

    const isModalOpen = ref(false);

    const userStore = useUserStore()
    const { name, email } = storeToRefs(userStore)
    
    async function handleUpdateUser(formData) {
        await userStore.updateUser(formData)
    }

</script>
    
<template>
    <BaseLayout>
        <div class="profile-wrapper">
            <UserCard
                @open-edit="isModalOpen = true"
                :user-email="email"
                :user-name="name"
            />
            <UserStats 
                :total-skills="skillsCount"
                :total-edges="edgesCount"
                :total-items="itemsCount"
                :total-effects="effectsCount"
                :total-characters="charactersCount"
            />
        </div>
        <EditProfileModal
            :is-open="isModalOpen"
            :user-email="email"
            :user-name="name"
            @close="isModalOpen = false" 
            @save="handleUpdateUser"
        />
    </BaseLayout>
</template>

<style scoped>

    .profile-wrapper {
        display: flex;
        justify-content: space-around; 
        align-items: flex-start;
        padding: 40px 20px;
        gap: 20px;
        flex-wrap: wrap;
        max-width: 1200px;
        margin: 0 auto;
    }

</style>