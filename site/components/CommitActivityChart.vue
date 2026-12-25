<script setup lang="ts">
// Weekly software repository activity or the account's complete public commit history.
// Both views share this client:visible island and the CSP-safe chart setup.
import { computed, onMounted, ref } from 'vue';
import { useChart } from './useChart';
import { commitActivityOption, userCommitsOption } from '../lib/chartOptions';
import { isFresherThan, loadLiveSnapshot } from '../lib/githubLive';
import { activityRows, type ActivityRows } from '../lib/githubRows';
import type { UiSlices } from '../lib/i18n/slices';
import { DEFAULT_LOCALE, type Locale } from '../lib/i18n/locales';
import { fmt } from '../lib/i18n/format';
import { loadLiveUserCommits } from '../lib/githubUserLive';
import { userCommitRows, type UserCommitMode } from '../lib/githubUserRows';
import type { UserCommitMonth } from '../lib/githubUserSchema';
import { isSnapshotFresher } from '../lib/liveSnapshot';

type RepositoryActivity = {
  data: ActivityRows; repos: string[]; strings: UiSlices['commitActivityChart'];
  history?: never; historyStrings?: never;
};
type AccountActivity = {
  history: UserCommitMonth[]; historyStrings: UiSlices['userCommitChart'];
  data?: never; repos?: never; strings?: never;
};
const props = defineProps<(RepositoryActivity | AccountActivity) & { fetchedAt: string; locale?: Locale }>();
const data = ref<ActivityRows>(props.data ?? { weeks: [], series: [] });
const history = ref(props.history ?? []);
const mode = ref<UserCommitMode>('year');
const labels = computed(() => props.historyStrings ?? props.strings!);
const total = computed(() => new Intl.NumberFormat(props.locale ?? DEFAULT_LOCALE).format(history.value.reduce((sum, month) => sum + month.total, 0)));

onMounted(async () => {
  if (props.historyStrings) {
    const live = await loadLiveUserCommits();
    if (isSnapshotFresher(live, props.fetchedAt)) history.value = live.months;
    return;
  }
  const live = await loadLiveSnapshot();
  if (isFresherThan(live, props.fetchedAt)) data.value = activityRows(live, props.repos ?? []);
});

const el = useChart(
  () => props.historyStrings
    ? userCommitsOption(userCommitRows(history.value, mode.value), props.historyStrings.count, props.locale ?? DEFAULT_LOCALE)
    : commitActivityOption(data.value, props.strings!, props.locale ?? DEFAULT_LOCALE),
  // square, sized by the stylesheet (.chart-square)
  () => null,
);
</script>

<template>
  <!-- the account view's total and switch sit under the chart, so the charts
       of the row start at the same height -->
  <figure class="chart-cell">
    <h3 class="chart-title">{{ labels.title }}</h3>
    <div ref="el" class="github-chart chart-square" role="img" :aria-label="labels.ariaLabel"></div>
    <figcaption>
      <template v-if="historyStrings">
        <div class="chart-modes" role="group" :aria-label="historyStrings.groupBy">
          <button type="button" class="chart-mode-btn" :class="{ active: mode === 'year' }" :aria-pressed="mode === 'year'" @click="mode = 'year'">{{ historyStrings.yearly }}</button>
          <button type="button" class="chart-mode-btn" :class="{ active: mode === 'month' }" :aria-pressed="mode === 'month'" @click="mode = 'month'">{{ historyStrings.monthly }}</button>
        </div>
        <p v-if="history.length" class="github-user-total">{{ fmt(historyStrings.total, { count: total }) }}</p>
        <p v-else class="github-empty">{{ historyStrings.empty }}</p>
      </template>
      {{ labels.caption }}
    </figcaption>
  </figure>
</template>
