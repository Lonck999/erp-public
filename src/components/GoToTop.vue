<template>
  <a
    href="javascript:;"
    class="to_top"
    :class="showToTopBtn ? 'focus' : null"
    @click="toTopEvent"
  >
    <Svg name="arrow_r"></Svg>
  </a>
</template>

<script>
import { ref, onMounted } from "vue";
import Svg from "@/components/ShowSvg.vue";

export default {
  components: { Svg },
  setup() {
    let showToTopBtn = ref(false);

    onMounted(() => {
      window.addEventListener("scroll", () =>
        scrollY >= 300
          ? (showToTopBtn.value = true)
          : (showToTopBtn.value = false)
      );
    });

    const toTopEvent = () => {
      window.scroll({
        top: 0,
        behavior: "smooth",
      });
    };

    return {
      showToTopBtn,
      toTopEvent,
    };
  },
};
</script>
