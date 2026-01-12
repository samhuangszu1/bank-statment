<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { UploadCloud, FileText, X } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const { t } = useI18n()

const props = defineProps<{
  modelValue?: File | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', file: File | null): void
}>()

const isDragging = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = true
}

const handleDragLeave = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = false
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = false
  
  if (e.dataTransfer?.files.length) {
    const file = e.dataTransfer.files[0]
    if (file && file.type === 'application/pdf') {
      emit('update:modelValue', file)
    }
  }
}

const handleFileSelect = (e: Event) => {
  const input = e.target as HTMLInputElement
  if (input.files?.length) {
    const file = input.files[0]
    if (file) {
      emit('update:modelValue', file)
    }
  }
}

const removeFile = () => {
  emit('update:modelValue', null)
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const triggerFileInput = () => {
  fileInput.value?.click()
}
</script>

<template>
  <div class="w-full">
    <div
      v-if="!modelValue"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
      @click="triggerFileInput"
      :class="cn(
        'relative flex flex-col items-center justify-center w-full p-12 transition-colors border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50',
        isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'
      )"
    >
      <input
        ref="fileInput"
        type="file"
        class="hidden"
        accept="application/pdf"
        @change="handleFileSelect"
      />
      <div class="flex flex-col items-center text-center">
        <div class="p-4 mb-4 bg-indigo-100 rounded-full text-indigo-600">
          <UploadCloud class="w-8 h-8" />
        </div>
        <p class="mb-2 text-lg font-semibold text-gray-700">
          {{ t('app.upload') }}
        </p>
        <p class="text-sm text-gray-500">
          {{ t('app.dragDrop') }}
        </p>
      </div>
    </div>

    <div
      v-else
      class="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg shadow-sm"
    >
      <div class="flex items-center gap-4">
        <div class="p-3 bg-red-100 rounded-lg text-red-600">
          <FileText class="w-6 h-6" />
        </div>
        <div>
          <p class="font-medium text-gray-900">{{ modelValue.name }}</p>
          <p class="text-sm text-gray-500">
            {{ (modelValue.size / 1024 / 1024).toFixed(2) }} MB
          </p>
        </div>
      </div>
      <button
        @click="removeFile"
        class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
      >
        <X class="w-5 h-5" />
      </button>
    </div>
  </div>
</template>
