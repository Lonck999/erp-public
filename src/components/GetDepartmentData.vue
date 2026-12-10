<template></template>

<script>
import { onMounted, watch } from "vue";
import Svg from "@/components/ShowSvg.vue";
import { useStoreDropdowns } from "@/store/dropdowns";

export default {
  components: { Svg },
  props: { companyId: "" },
  setup(props, { emit }) {
    const store = useStoreDropdowns();
    let floor = [];
    let count = 0;

    onMounted(async () => store.$reset());

    const createDepartmentTree = async () => {
      document.querySelector("body").classList.add("loading")
      floor = []
      if(!props.companyId) return
      store.dropdownDepartmentParam.companyId = props.companyId;
      await store.actionGetDropdownDepartmentAsync();
      store.resultDropdownDepartment.infos?.forEach((item) => {
        if (item.parentId === 0) floor.push(item);
        else search(item, item.parentId, null);
      });
      emit("departmentTree", floor);
      document.querySelector("body").classList.remove("loading")
    };

    const search = (origin, parent, grandParent) => {
      count++;
      const target = grandParent
        ? store.resultDropdownDepartment?.infos.find(
            (item) => item.value === grandParent
          )
        : store.resultDropdownDepartment?.infos.find(
            (item) => item.value === parent
          );
      if (target.parentId !== 0) {
        search(origin, parent, target.parentId);
      } else {
        !floor[count] ? floor.push([origin]) : floor[count].push(origin);
        count = 0;
      }

      //  尋找自己有沒有父層 有就loop
  
      //  第一輪(編號,父層編號,null)
      //  用父層編號去找部門 不是總經理的話就再跑一次

      //  第二輪開始(編號,父層編號,祖父層編號)
      //  用祖父層編號去找部門 不是總經理的話就再跑一次
    };

    watch(props, () => createDepartmentTree());

    return {};
  },
};
</script>
