<script setup>
    defineProps({
      name: String
    });
    defineEmits(['select']);
</script>
    
    <template>
      <div class="character-item" @click="$emit('select')">
        <span class="character-item__name">{{ name }}</span>
      </div>
    </template>
    
<style scoped>
    .character-item {
    padding: 20px 15px;
    border-bottom: 1px solid #e0e0e0;
    cursor: pointer;
    transition: all 0.2s;
    }

    .character-item:hover {
    background-color: rgba(212, 193, 131, 0.1);
    padding-left: 20px;
    }

    .character-item__name {
    color: #222831;
    font-weight: 500;
    }
</style>