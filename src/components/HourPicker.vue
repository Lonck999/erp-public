<template>
  <div class="hour_picker">
    <div class="text_box">
      <label class="text_main">
        <input type="text" required  v-model="showValue"/>
        <b class="title">{{ props.name }}</b>
      </label>
    </div>
    <div class="picker_btn_box">
        <slot></slot>
    </div>
  </div>
</template>

<script>
import Svg from "@/components/ShowSvg.vue";
import { ref, computed } from "vue";

export default {
  components: {
    Svg,
  },
  props:{
    name: String,
    value: Number
  },
  setup(props) {
    let showValue = ref(props.value)

    return {
      props,
      showValue,
    };
  },
};
</script>
