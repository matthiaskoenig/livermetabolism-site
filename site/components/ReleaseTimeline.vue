<script setup lang="ts">
// Every release of every repository as one dot per release, one lane per
// repository. Needs a canvas, so this island (client:visible) is what renders
// it; the rows it starts from are computed at build time and replaced when a
// newer snapshot is available.
import { onMounted, ref } from 'vue';
import { openInNewTab, useChart } from './useChart';
import { releaseTimelineOption } from '../lib/chartOptions';
import { isFresherThan, loadLiveSnapshot } from '../lib/githubLive';
import { releaseTimelineRows, releaseUrl, type TimelineRow } from '../lib/githubRows';
import type { UiSlices } from '../lib/i18n/slices';

const props = defineProps<{ rows: TimelineRow[]; repos: string[]; fetchedAt: string; strings: UiSlices['releaseTimeline'] }>();
const rows = ref<TimelineRow[]>(props.rows);

onMounted(async () => {
  const live = await loadLiveSnapshot();
  if (isFresherThan(live, props.fetchedAt)) rows.value = releaseTimelineRows(live, props.repos);
});

const el = useChart(
  () => releaseTimelineOption(rows.value),
  // square, sized by the stylesheet (.chart-square)
  () => null,
  (params) => {
    // the point carries [date, lane, tag]; the URL comes from its lane
    const [, lane, tag] = (params as { value: [string, number, string] }).value;
    const row = rows.value[lane];
    if (row && typeof tag === 'string') openInNewTab(releaseUrl(row, tag));
  },
);
</script>

<template>
  <figure class="chart-cell">
    <h3 class="chart-title">{{ strings.title }}</h3>
    <div ref="el" class="github-chart chart-square" role="img" :aria-label="strings.ariaLabel"></div>
    <figcaption>{{ strings.caption }}</figcaption>
  </figure>
</template>
