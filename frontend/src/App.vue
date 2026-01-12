<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import LanguageSwitcher from './components/LanguageSwitcher.vue'
import FileUpload from './components/FileUpload.vue'
import { FileSpreadsheet, ArrowRight, Loader2, AlertCircle } from 'lucide-vue-next'
import { generateExcel, type ConversionResult } from './lib/excel'
import { extractTextFromPDF } from './utils/pdf'

const { t } = useI18n()
const file = ref<File | null>(null)
const isConverting = ref(false)
const error = ref<string | null>(null)

const handleConvert = async () => {
  if (!file.value) return
  
  isConverting.value = true
  error.value = null
  
  try {
    // Step 1: Extract text from PDF in browser (pdfjs works natively here)
    console.log('Extracting text from PDF...')
    const pdfText = await extractTextFromPDF(file.value)
    
    if (!pdfText.trim()) {
      throw new Error('Could not extract text from PDF. It might be an image-only PDF.')
    }
    console.log('PDF text extracted, length:', pdfText.length)

    // Step 2: Send extracted text to backend for AI conversion
    const apiUrl = import.meta.env.VITE_API_URL || ''
    const response = await fetch(`${apiUrl}/api/convert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: pdfText })
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('Server Error Details:', errorData)
      throw new Error(errorData.error || `Server Error: ${response.status}`)
    }

    const data: ConversionResult = await response.json()
    
    if (!data.accounts || data.accounts.length === 0) {
      throw new Error(t('app.noDataFound') || 'No transaction data found in PDF')
    }

    generateExcel(data, file.value.name.replace('.pdf', '.xlsx'))

  } catch (e: any) {
    console.error('Conversion failed:', e)
    error.value = e.message || 'Unknown error occurred'
  } finally {
    isConverting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center gap-3">
            <div class="bg-indigo-600 p-2 rounded-lg text-white">
              <FileSpreadsheet class="w-6 h-6" />
            </div>
            <h1 class="text-xl font-bold text-gray-900">
              {{ t('app.title') }}
            </h1>
          </div>
          <LanguageSwitcher />
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="bg-white rounded-2xl shadow-xl p-8">
        <div class="space-y-8">
          <!-- Upload Section -->
          <div>
            <FileUpload v-model="file" />
          </div>

          <!-- Error Message -->
          <div v-if="error" class="p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3 text-red-700">
            <AlertCircle class="w-5 h-5 shrink-0 mt-0.5" />
            <span class="text-sm font-medium">{{ error }}</span>
          </div>

          <!-- Actions -->
          <div class="flex justify-end">
            <button
              v-if="file"
              @click="handleConvert"
              :disabled="isConverting"
              class="inline-flex items-center gap-2 px-6 py-3 text-base font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Loader2 v-if="isConverting" class="w-5 h-5 animate-spin" />
              <span>{{ isConverting ? t('app.converting') : t('app.download') }}</span>
              <ArrowRight v-if="!isConverting" class="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
