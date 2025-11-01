<template>
  <div id="app">
    <div :class="styles.container">
      <h1>Vue.js DatePicker</h1>

      <div :class="styles.languageSelector">
        <label for="locale-select" :class="styles.languageLabel">Выберите язык:</label>
        <select 
          id="locale-select"
          v-model="selectedLocale" 
          :class="styles.languageSelect"
        >
          <option v-for="lang in AVAILABLE_LANGUAGES" :key="lang.code" :value="lang.code">
            {{ lang.name }}
          </option>
        </select>
      </div>

      <div 
        v-for="demo in demos" 
        :key="demo.id" 
        :class="styles.demoSection"
      >
        <h2>{{ demo.title }}</h2>
        <DatePicker 
          :date="demo.date"
          :locale="selectedLocale"
          @select-date="(dateInfo) => handleDateSelected(demo.id, dateInfo)" 
        />
        <div v-if="selectedDates[demo.id]" :class="styles.result">
          <strong>{{ getResultLabel() }}:</strong> {{ selectedDates[demo.id].formatted }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import DatePicker from './components/DatePicker.vue';
import { AVAILABLE_LANGUAGES, RESULT_LABELS, FALLBACK_LOCALE } from './constants/datepicker.js';
import styles from './App.module.scss';

const selectedLocale = ref('ru-RU');
const selectedDates = ref({});

const demos = [
  {
    id: 1,
    title: 'Базовое использование',
    date: null
  },
  {
    id: 2,
    title: 'С начальной датой',
    date: '2024-06-15'
  }
];

const handleDateSelected = (id, dateInfo) => {
  selectedDates.value[id] = dateInfo;
};

const getResultLabel = () => {
  return RESULT_LABELS[selectedLocale.value] || RESULT_LABELS[FALLBACK_LOCALE];
};
</script>
