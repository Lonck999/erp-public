<template :name="name">
  <div class="file_view_box">
    <div class="dark_background"></div>
    <div class="file_view">
      <a href="javascript:;" class="close" @click="closeView">
        <Svg name="close"></Svg>
    </a>
      <slot></slot>
    </div>
  </div>
</template>

<script>
import Svg from "@/components/ShowSvg.vue";
export default {
    components: { Svg },
  setup() {
    const closeView = () => {
        document.querySelector(".file_view_box").classList.remove("focus")
        document.querySelector("body").classList.remove("stop_scroll")
    };

    return {
      closeView,
    };
  },
};
</script>
