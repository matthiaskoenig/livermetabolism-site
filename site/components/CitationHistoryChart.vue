<script setup lang="ts">
// Total citations over time (client:visible island, see
// CitationsPerYearChart.vue for the refresh pattern): year-end totals derived
// from Scholar's histogram, then one point per daily snapshot. The caption
// says where the points come from.
import { computed, onMounted, ref } from 'vue';
import { useChart } from './useChart';
import { citationHistoryOption } from '../lib/chartOptions';
import type { UiSlices } from '../lib/i18n/slices';
import { isScholarFresherThan, loadLiveScholar } from '../lib/scholarLive';
import { historyNote, historyRows, type HistoryRow } from '../lib/scholarRows';
import { DEFAULT_LOCALE, type Locale } from '../lib/i18n/locales';

const props = defineProps<{ rows: HistoryRow[]; fetchedAt: string; strings: UiSlices['citationHistoryChart']; locale?: Locale }>();
const rows = ref<HistoryRow[]>(props.rows);

onMounted(async () => {
  const live = await loadLiveScholar();
  if (isScholarFresherThan(live, props.fetchedAt)) rows.value = historyRows(live);
});

const note = computed(() => historyNote(rows.value, props.strings.historyNote));
const el = useChart(
  () => citationHistoryOption(rows.value, props.strings.citation, props.locale ?? DEFAULT_LOCALE),
  // square, sized by the stylesheet (.chart-square)
  () => null,
);
</script>

<template>
  <figure class="chart-cell">
    <h3 class="chart-title">{{ strings.ariaLabel }}</h3>
    <div ref="el" class="chart-square" role="img" :aria-label="strings.ariaLabel"></div>
    <figcaption>{{ strings.ariaLabel }}<span v-if="note"> ({{ note }})</span>.</figcaption>
  </figure>
</template>
