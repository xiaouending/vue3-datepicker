<template>
  <div :class="styles.datepicker">
    <div :class="styles.datepickerHeader">
      <button 
        @click="previousMonth" 
        :class="styles.datepickerNavBtn"
        type="button"
        :aria-label="previousMonthLabel"
      >
        ‹
      </button>
      <div :class="styles.datepickerMonthYear">
        <select v-model="currentMonth" :class="styles.datepickerSelect">
          <option v-for="(month, index) in localizedMonths" :key="index" :value="index">
            {{ month }}
          </option>
        </select>
        <select v-model="currentYear" :class="styles.datepickerSelect">
          <option v-for="year in years" :key="year" :value="year">
            {{ year }}
          </option>
        </select>
      </div>
      <button 
        @click="nextMonth" 
        :class="styles.datepickerNavBtn"
        type="button"
        :aria-label="nextMonthLabel"
      >
        ›
      </button>
    </div>
    
    <div :class="styles.datepickerWeekdays">
      <div 
        v-for="day in localizedWeekdays" 
        :key="day" 
        :class="styles.datepickerWeekday"
      >
        {{ day }}
      </div>
    </div>
    
    <div :class="styles.datepickerDays">
      <div 
        v-for="(day, index) in calendarDays" 
        :key="index"
        :class="[
          styles.datepickerDay,
          {
            [styles.datepickerDayOtherMonth]: !day.isCurrentMonth,
            [styles.datepickerDayToday]: day.isToday,
            [styles.datepickerDaySelected]: day.isSelected,
            [styles.datepickerDayDisabled]: day.disabled
          }
        ]"
        @click="selectDate(day)"
      >
        {{ day.date }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import {
  DATE_FORMAT_REGEX,
  DEFAULT_LOCALE,
  FALLBACK_LOCALE,
  DEFAULT_START_YEAR,
  DEFAULT_END_YEAR,
  MONTHS_IN_YEAR,
  DAYS_IN_WEEK,
  CALENDAR_DAYS_COUNT,
  FORMAT_REFERENCE_YEAR,
  MONDAY_REFERENCE_DATE,
  SUNDAY_OFFSET,
  ARIA_LABELS
} from '../constants/datepicker.js';
import styles from './DatePicker.module.scss';

const props = defineProps({
  date: {
    type: String,
    default: null,
    validator: (value) => {
      if (!value) return true;
      return DATE_FORMAT_REGEX.test(value);
    }
  },
  locale: {
    type: String,
    default: DEFAULT_LOCALE
  },
  startYear: {
    type: Number,
    default: DEFAULT_START_YEAR
  },
  endYear: {
    type: Number,
    default: DEFAULT_END_YEAR
  }
});

const emit = defineEmits(['select-date']);

const selectedDate = ref(null);
const currentMonth = ref(0);
const currentYear = ref(new Date().getFullYear());

const years = computed(() => {
  return Array.from(
    { length: props.endYear - props.startYear + 1 },
    (_, i) => props.startYear + i
  );
});

const localizedMonths = computed(() => {
  const formatter = new Intl.DateTimeFormat(props.locale, { month: 'long' });
  return Array.from({ length: MONTHS_IN_YEAR }, (_, i) => 
    formatter.format(new Date(FORMAT_REFERENCE_YEAR, i, 1))
  );
});

const localizedWeekdays = computed(() => {
  const formatter = new Intl.DateTimeFormat(props.locale, { weekday: 'short' });
  return Array.from({ length: DAYS_IN_WEEK }, (_, i) => 
    formatter.format(new Date(FORMAT_REFERENCE_YEAR, 0, MONDAY_REFERENCE_DATE + i))
  );
});

const getAriaLabel = (type) => {
  return ARIA_LABELS[props.locale]?.[type] || ARIA_LABELS[FALLBACK_LOCALE][type];
};

const previousMonthLabel = computed(() => getAriaLabel('previous'));
const nextMonthLabel = computed(() => getAriaLabel('next'));

const today = computed(() => {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth(),
    date: now.getDate()
  };
});

const isDateToday = (year, month, date) => {
  return (
    year === today.value.year &&
    month === today.value.month &&
    date === today.value.date
  );
};

const isDateSelected = (year, month, date) => {
  if (!selectedDate.value) return false;
  return (
    year === selectedDate.value.getFullYear() &&
    month === selectedDate.value.getMonth() &&
    date === selectedDate.value.getDate()
  );
};

const createDayObject = (year, month, date, isCurrentMonth) => ({
  date,
  fullDate: new Date(year, month, date),
  isCurrentMonth,
  isToday: isDateToday(year, month, date),
  isSelected: isDateSelected(year, month, date),
  disabled: false
});

const getMondayBasedDayOfWeek = (date) => {
  return (date.getDay() + SUNDAY_OFFSET) % DAYS_IN_WEEK;
};

const calendarDays = computed(() => {
  const days = [];
  const firstDay = new Date(currentYear.value, currentMonth.value, 1);
  const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0);
  const daysBefore = getMondayBasedDayOfWeek(firstDay);

  // Добавляем дни предыдущего месяца
  const prevMonthLastDay = new Date(currentYear.value, currentMonth.value, 0);
  for (let i = daysBefore - 1; i >= 0; i--) {
    days.push(createDayObject(
      currentYear.value,
      currentMonth.value - 1,
      prevMonthLastDay.getDate() - i,
      false
    ));
  }

  // Добавляем дни текущего месяца
  for (let date = 1; date <= lastDay.getDate(); date++) {
    days.push(createDayObject(
      currentYear.value,
      currentMonth.value,
      date,
      true
    ));
  }

  // Добавляем дни следующего месяца до заполнения сетки
  const remainingDays = CALENDAR_DAYS_COUNT - days.length;
  for (let date = 1; date <= remainingDays; date++) {
    days.push(createDayObject(
      currentYear.value,
      currentMonth.value + 1,
      date,
      false
    ));
  }

  return days;
});

const parseAndSetDate = (dateString) => {
  const [year, month, day] = dateString.split('-').map(Number);
  currentMonth.value = month - 1;
  currentYear.value = year;
  selectedDate.value = new Date(year, month - 1, day);
};

const initializeDate = () => {
  if (props.date) {
    parseAndSetDate(props.date);
  } else {
    const now = new Date();
    currentMonth.value = now.getMonth();
    currentYear.value = now.getFullYear();
    selectedDate.value = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
};

const changeMonth = (delta) => {
  const newDate = new Date(currentYear.value, currentMonth.value + delta, 1);
  currentMonth.value = newDate.getMonth();
  currentYear.value = newDate.getFullYear();
};

const previousMonth = () => changeMonth(-1);
const nextMonth = () => changeMonth(1);

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const selectDate = (day) => {
  selectedDate.value = new Date(day.fullDate);
  emit('select-date', {
    date: selectedDate.value,
    formatted: formatDate(selectedDate.value)
  });
};

watch(() => props.date, (newDate) => {
  if (newDate) {
    parseAndSetDate(newDate);
  }
});

onMounted(initializeDate);
</script>
