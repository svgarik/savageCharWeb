<script setup>
    import BaseLayout from '@/layouts/BaseLayout.vue';
    import { useRouter, useRoute } from 'vue-router';
    import { computed } from 'vue';
    
    const router = useRouter();
    const route = useRoute();
    const pageName = computed(() => {
        return route.path.replace('/', '').toUpperCase()
    });

    const viewGlobalContext = () => {
        router.push('/characters');
    };
</script>
    
<template>
      <BaseLayout>

          <div class="actions">
            <!-- Кнопка перехода к общему списку -->
            <button 
              class="mode-switch-btn" 
              @click="viewGlobalContext"
            >
              <span class="icon"></span>
              Перейти к списку всех {{ pageName.toLowerCase() }}
            </button>

          </div>

        <div class="placeholder">
          <div class="placeholder__content">
            <h1 class="placeholder__title">Раздел «{{ pageName }}»</h1>
            <p class="placeholder__text">Эта страница сейчас находится в разработке.</p>
          </div>
        </div>
      </BaseLayout>
</template>
    
<style scoped>
    .placeholder {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 60vh;
      text-align: center;
    }
    
    .placeholder__content {
      background: white;
      padding: 3rem;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    }
    
    .placeholder__text {
      color: #7f8c8d;
      margin-bottom: 1.5rem;
    }

    .placeholder {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 60vh;
      text-align: center;
    }
    
    .placeholder__content {
      background: white;
      padding: 3rem;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
      position: relative;
    }

    .context-badge {
      position: absolute;
      top: -15px;
      left: 50%;
      transform: translateX(-50%);
      background: #8a7a4a;
      color: white;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: bold;
      white-space: nowrap;
    }
    
    .placeholder__title {
      font-family: "Times New Roman", Times, serif;
      margin-bottom: 1rem;
    }

    .placeholder__text {
      color: #7f8c8d;
      margin-bottom: 2rem;
    }

    .actions {
      display: flex;
      justify-content: center;
      gap: 10px;
    }

    .mode-switch-btn {
      background: #fdfaf3;
      border: 1px solid #dccc94;
      color: #8a7a4a;
      padding: 10px 20px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
    }

    .mode-switch-btn:hover {
      background: #dccc94;
      color: #2c2c2c;
    }

    /* Стиль для кнопки возврата к персонажу */
    .mode-switch-btn.context {
      border-color: #8a7a4a;
      background: #f5f1e6;
    }
</style>