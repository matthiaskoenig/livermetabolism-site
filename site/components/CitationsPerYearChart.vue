<script setup lang="ts">
// Citations per year from the Google Scholar histogram (client:visible island;
// same refresh pattern as the GitHub charts: the bars are server-rendered as
// props and recomputed on mount when the snapshot on the `github-data` branch
// is newer than the one this page was built from).
import { onMounted, ref } from 'vue';
import { useChart } from './useChart';
import { citationsPerYearOption } from '../lib/chartOptions';
import type { UiSlices } from '../lib/i18n/slices';
import { isScholarFresherThan, loadLiveScholar } from '../lib/scholarLive';
import { perYearRows, type PerYearRow } from '../lib/scholarRows';
import { DEFAULT_LOCALE, type Locale } from '../lib/i18n/locales';

const props = defineProps<{ rows: PerYearRow[]; fetchedAt: string; strings: UiSlices['citationsPerYearChart']; locale?: Locale }>();
const rows = ref<PerYearRow[]>(props.rows);

onMounted(async () => {
  const live = await loadLiveScholar();
  if (isScholarFresherThan(live, props.fetchedAt)) rows.value = perYearRows(live);
});

const el = useChart(
  () => citationsPerYearOption(rows.value, props.strings.citation, props.locale ?? DEFAULT_LOCALE),
  // square, sized by the stylesheet (.chart-square)
  () => null,
);
</script>

<template>
  <figure class="chart-cell">
    <h3 class="chart-title">{{ strings.ariaLabel }}</h3>
    <div ref="el" class="chart-square" role="img" :aria-label="strings.ariaLabel"></div>
    <figcaption>{{ strings.caption }}</figcaption>
  </figure>
</template>
