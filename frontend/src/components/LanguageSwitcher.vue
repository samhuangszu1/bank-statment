<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Globe } from 'lucide-vue-next'

const { locale } = useI18n()

const languages = [
  { code: 'zh-CN', name: '简体中文' },
  { code: 'zh-TW', name: '繁體中文' },
  { code: 'en-US', name: 'English' }
]
</script>

<template>
  <div class="relative group">
    <button class="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
      <Globe class="w-4 h-4" />
      <span>{{ languages.find(l => l.code === locale)?.name }}</span>
    </button>
    <div class="absolute right-0 z-10 hidden w-40 mt-1 origin-top-right bg-white border border-gray-200 divide-y divide-gray-100 rounded-md shadow-lg group-hover:block">
      <div class="py-1">
        <button
          v-for="lang in languages"
          :key="lang.code"
          @click="locale = lang.code as any"
          class="block w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-100"
          :class="{ 'bg-gray-50 font-semibold': locale === lang.code }"
        >
          {{ lang.name }}
        </button>
      </div>
    </div>
  </div>
</template>
