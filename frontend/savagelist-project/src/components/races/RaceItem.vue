<script setup>
    defineProps({
      name: String
    });
    defineEmits(['select']);
</script>
    
    <template>
      <div class="race-item" @click="$emit('select')">
        <span class="race-item__name">{{ name }}</span>
      </div>
    </template>
    
<style scoped>
    .race-item {
    padding: 20px 15px;
    border-bottom: 1px solid #e0e0e0;
    cursor: pointer;
    transition: all 0.2s;
    }

    .race-item:hover {
    background-color: rgba(212, 193, 131, 0.1);
    padding-left: 20px;
    }

    .race-item__name {
    color: #222831;
    font-weight: 500;
    }
</style>