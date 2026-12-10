<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <!-- <div class="tool_box">
      <div class="search_box">
        <div class="select_box">
          <label class="select_main">
            <select required disabled v-model="companyDropdownValue">
              <option value="" disabled selected>公司名稱</option>
              <option value="0">全部</option>
              <template
                v-for="(data, id) in storeDropdowns.resultDropdownCompany.infos"
                :key="id"
              >
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
          </label>
        </div>
      </div>
    </div> -->
    <div class="data_list_box">
      <FlyBox :flyIng="flyBoxSwitch" v-if="!dataRender">
        <a href="javascript:;" class="close sort_show" @click="flyBoxSwitch = false"><Svg name="close"></Svg></a>
        <Draggable v-model="store.putFlowRoleDataBox.flowRoles" :maxLevel="1" :watermark="false" :key="enforceRender"
          @change="sort" @leave="enforceRender += 1">
          <template #default="{ node }">
            <div class="data_list">
              <div class="full_flex">
                <div class="sort_show drag_btn">
                  <Svg name="hamburger"></Svg>
                </div>
                <div class="text_box sort_show">
                  <label class="text_main">
                    <input type="text" name="flowRoleName" required="" v-model="node.flowRoleName" />
                    <b class="title">簽核角色</b>
                  </label>
                </div>
                <div class="radio_box">
                  <b class="title">是否判斷部門</b>
                  <div class="radio_main">
                    <label>
                      <input type="radio" :value="true" v-model="node.isSupervisor" /><b></b>是
                    </label>
                    <label>
                      <input type="radio" :value="false" v-model="node.isSupervisor" /><b></b> 否
                    </label>
                  </div>
                </div>
              </div>
              <a href="javascript:;" class="remove" @click="remove(node.sort)"><Svg name="remove"></Svg></a>
            </div>
          </template>
        </Draggable>
      </FlyBox>
      <div>
        <a href="javascript:;" class="c_main linkuse d_inline_flex" @click="addRole">+ 新增簽核角色</a>
      </div>
      <a href="javascript:;" class="fly_sort" @click="flyBoxSwitch = true"><Svg name="sort"></Svg></a>
    </div>
    <div class="btn_box jcc">
      <button type="submit" class="btn yellow img_w16 l_size" form="FlowRoleForm" @click="sendApi">
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <button class="btn gray l_size" @click="resetData">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button>
      <router-link to="/FlowRoleList" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from "vue";

import { useRoute, useRouter } from "vue-router";

import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import FlyBox from "@/components/FlyBox.vue";

import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreFlowRole } from "@/store/flowRole";

import { BaseTree, Draggable } from "@he-tree/vue";
import "@he-tree/vue/style/default.css";

import LightBox from "@/components/LightBox.vue";

export default {
  components: { UserInformation, Svg, FlyBox, Draggable, LightBox },
  props: {
    title: String,
  },
  setup() {
    const store = useStoreFlowRole();
    const storeDropdowns = useStoreDropdowns();
    const route = useRoute();
    const router = useRouter();
    const enforceRender = ref(0);
    const dataRender = ref(true)
    const remindLightBoxSwitch = ref(false)
    let companyDropdownValue = ref(0);
    let flyBoxSwitch = ref(false);
    let checkArray = [];

    onMounted(async () => {
      storeDropdowns.$reset();
      // await storeDropdowns.actionGetDropdownCompanyAsync();
      companyDropdownValue.value = route.params.company;
      store.$reset();
      store.flowRoleParam.companyId = parseInt(route.params.company);
      await store.actionEditInitAsync();
      dataRender.value = false
    });

    const sort = () => {
      for (let i = 0; i < store.resultFlowRole.infos.length; i++) {
        store.resultFlowRole.infos[i].sort = i + 1;
      }
    };

    const addRole = () => {
      store.getPutFlowDataDataBox.flowRoles.push({
        flowRoleId: null,
        flowRoleName: "",
        isSupervisor: false,
        sort: store.resultFlowRole.infos.length + 1,
      });
      enforceRender.value++;
    };

    const remove = (index) => {
      store.getPutFlowDataDataBox.flowRoles.splice(index - 1, 1);
      sort();
      enforceRender.value++;
    };

    const sendApi = async () => {
      store.getPutFlowDataDataBox.companyId = parseInt(route.params.company);
      store.getPutFlowDataDataBox.flowRoles.forEach((item, index) => {
        if (item.flowRoleName == "") {
          checkArray.unshift(index);
        }
      });
      checkArray.forEach((item, Index) => {
        store.getPutFlowDataDataBox.flowRoles.splice(item, 1);
      });
      sort();
      await store.actionPutFlowRoleAsync();
      if(store.resultErrorMessage !== "") remindLightBoxSwitch.value = true
      // else router.push("/FlowRoleList");
    };

    const resetData = async () => {
      await store.actionEditInitAsync();
      enforceRender.value++;
    };

    return {
      store,
      storeDropdowns,
      companyDropdownValue,
      flyBoxSwitch,
      enforceRender,
      dataRender,
      remindLightBoxSwitch,
      sort,
      addRole,
      remove,
      sendApi,
      resetData,
    };
  },
};
</script>

<style lang="scss" scoped>

</style>
