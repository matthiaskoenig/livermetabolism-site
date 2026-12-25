<script setup lang="ts">
import { tagSlugs } from '../lib/text';
import Icon from './Icon.vue';
import PeopleAvatars from './PeopleAvatars.vue';
import TagList from './TagList.vue';
import { fmt } from '../lib/i18n/format';
import type { UiSlices } from '../lib/i18n/slices';
import type { PeopleMap } from '../lib/people';
import { relativeDate, shortDate, type RepoStats } from '../lib/githubRows';
import type { SoftwareData } from '../lib/schemas';
import type { Entry, TagInfo } from '../lib/views';

// `repo` is this card's snapshot key (`owner/name` from `item.repository`) and
// `stats` the build-time row for it, null when the build had no snapshot for
// it. The line is rendered whenever there is a key — with every field hidden
// if there is no data yet — so the bundled script of SoftwareLive.astro can
// fill it in from the live snapshot even when the build fell back to
// emptySnapshot(). `data-repo` must stay the key, not GitHub's current
// `fullName`, or that lookup misses a renamed repository.
const props = defineProps<{
  item: Entry<SoftwareData>; tagInfo: TagInfo[]; peopleMap: PeopleMap; imageBase: string; avatarBase: string;
  repo?: string | null; stats?: RepoStats | null; strings: UiSlices['softwareCard'];
}>();
// absolute, so it stays right without being re-rendered by refreshRelativeDates()
const releaseTitle = () => (props.stats?.release ? fmt(props.strings.release, { tag: props.stats.release.tag, date: shortDate(props.stats.release.publishedAt) }) : props.strings.releases);
</script>

<template>
  <div class="project-card" :id="`software-${item.id}`" :data-tags="tagSlugs(item.tags)">
    <img v-if="item.image" :src="imageBase + item.image" :alt="item.name" loading="lazy" decoding="async" class="project-image project-image-contain" />
    <div class="project-body">
      <h3><a class="software-name-link" :href="`#software/${item.id}`" :data-detail="`software:${item.id}`">{{ item.name }}</a></h3>
      <TagList :tags="item.tags" :tag-info="tagInfo" />
      <p><strong>{{ item.title }}</strong><br />{{ item.description }}</p>
      <p v-if="item.core.length" class="software-core">
        {{ strings.core }}
        <template v-for="(c, i) in item.core" :key="c.name"><template v-if="i">, </template><a :href="c.repository" target="_blank" rel="noopener noreferrer">{{ c.name }}</a></template>
      </p>
      <p v-if="repo" class="software-stats" :data-repo="repo">
        <a class="software-stat" :hidden="!stats?.release" :href="stats?.release?.htmlUrl ?? stats?.htmlUrl ?? item.repository ?? undefined" :title="releaseTitle()" target="_blank" rel="noopener noreferrer"
          ><span data-field="release">{{ stats?.release?.tag ?? '' }}</span></a
        >
        <span class="software-stat" :hidden="!stats?.release" :title="strings.latestRelease"><time data-field="released" :datetime="stats?.release?.publishedAt">{{ stats?.release ? shortDate(stats.release.publishedAt) : '' }}</time></span>
        <span class="software-stat" :hidden="!stats" :title="strings.stars">★&nbsp;<span data-field="stars">{{ stats?.stars ?? '' }}</span></span>
        <span class="software-stat" :hidden="!stats" :title="strings.issues"><span data-field="issues">{{ stats ? fmt(strings.issuesOpen, { count: stats.openIssues }) : '' }}</span></span>
        <span class="software-stat" :hidden="!stats" :title="strings.lastPush"><span data-field="pushed" :data-iso="stats?.pushedAt">{{ stats ? relativeDate(stats.pushedAt, new Date(), strings.relativeDate) : '' }}</span></span>
        <span class="software-stat" :hidden="!stats?.language" :title="strings.language"><span data-field="language">{{ stats?.language ?? '' }}</span></span>
        <span class="software-stat" :hidden="!stats?.license" :title="strings.license"><span data-field="license">{{ stats?.license ?? '' }}</span></span>
      </p>
      <div class="project-links">
        <PeopleAvatars :people="item.people" :people-map="peopleMap" :avatar-base="avatarBase" />
        <span class="project-links-spacer"></span>
        <a v-if="item.homepage" :href="item.homepage" target="_blank" rel="noopener noreferrer" :title="strings.homepage"><Icon name="globe" /></a>
        <a v-if="item.repository" :href="item.repository" target="_blank" rel="noopener noreferrer" :title="strings.repository"><Icon name="github" /></a>
      </div>
    </div>
  </div>
</template>
