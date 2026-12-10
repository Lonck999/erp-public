<template>
  <div class="light_box" v-if="lightBoxSwitch" :class="{ d_none: !lightBoxSwitch, small: small, large: large, phoneFull: phoneFull, extendCar: extendCar, setCar: setCar, }">
    <div class="light_main">
      <a href="javascript:;" class="close" @click="$emit('closeLightBox',false)" v-if="showCloseBtn"><Svg name="close"></Svg></a>
      <slot></slot>
    </div>
  </div>
</template>

<script>
import { ref, computed } from "vue";
import Svg from "@/components/ShowSvg.vue";
export default {
  props: {
    lightBoxSwitch: false,
    showCloseBtn: false,
    small: false,
    large: false,
    phoneFull: false,
    extendCar: false,
    setCar: false,
  },
  emits: ['closeLightBox'],
  components: { Svg },
  setup(props, { emit }) {
    const lightBoxSwitch = computed(() => props.lightBoxSwitch)
    const showCloseBtn = computed(() => props.showCloseBtn)
    const small = computed(() => props.small)
    const large = computed(() => props.large)
    const phoneFull = computed(() => props.phoneFull)
    const extendCar = computed(() => props.extendCar)
    const setCar = computed(() => props.setCar)

    return {
      lightBoxSwitch,
      showCloseBtn,
      small,
      large,
      phoneFull,
      extendCar,
      setCar,
    };
  },
};
</script>
