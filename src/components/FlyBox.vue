<template class="e">
    <div class="dark_background" :class="{ d_none : !flyIng }"></div>
    <div class="fly_main" :class="{ focus : flyIng }">
        <slot></slot>
    </div>
</template>

<script>
export default {
  props: {
    flyIng: Boolean,
  },
  setup(props) {
    return {};
  },
};
</script>
