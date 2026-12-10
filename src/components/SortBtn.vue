<script setup>
import ShowSvg from "@/components/ShowSvg.vue";

const props = defineProps({
  situation: {
    type: String,
    default: "00",
  },
  sortName: {
    type: String,
  },
  apiSortName: {
    type: String,
  },
});

const emit = defineEmits(["sortEvent"]);
</script>

<template>
  <a
    href="javascript:;"
    class="sort"
    :class="{
      sort_up: situation === '01' && apiSortName === sortName,
      sort_down: situation === '02' && apiSortName === sortName,
    }"
    @click="$emit('sortEvent', sortName)"
    ><ShowSvg name="sort"
  /></a>
</template>
