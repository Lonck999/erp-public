<template>
  <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true" class="clock_jump">
    <div class="light_remind_text normal">
      <img src="@/assets/img/icon/warning.svg" />
      <p>
        {{ errorValue }}
      </p>
    </div>
    <div class="btn_box jcc">
      <a
        href="javascript:;"
        class="btn deep l_size long_size"
        @click="lightBoxSwitch = false"
      >
        關閉
      </a>
    </div>
  </LightBox>
  <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
    <div class="light_remind_text normal">
      <img src="@/assets/img/icon/warning.svg" />
      <p>
        {{ storeWorkflowRole.resultErrorMessage }}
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
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="search_box">
        <div class="select_box mobile_50">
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
        <div class="select_box m_rwd_0 mobile_50">
          <label class="select_main">
            <select required disabled v-model="workflowDropdownValue">
              <option value="" disabled selected>簽核類別</option>
              <template v-for="(data, id) in dropdownWorkflowData" :key="id">
                <option :value="data.workflowId">
                  {{ data.workflowTypeName }}
                </option>
              </template>
            </select>
            <b class="title">簽核類別</b>
          </label>
        </div>
      </div>
    </div>
    <div class="data_list_box">
      <FlyBox :flyIng="flyBoxSwitch" v-if="!dataRender">
        <a
          href="javascript:;"
          class="close sort_show"
          @click="flyBoxSwitch = false"
          ><Svg name="close"></Svg
        ></a>
        <Draggable
          v-model="storeWorkflowRole.putWorkflowRoleParam.flowRoleItems"
          :maxLevel="1"
          :watermark="false"
          :key="enforceRender"
          @change="sort"
          @leave="enforceRender += 1"
        >
          <template #default="{ node }">
            <div class="data_list">
              <div class="full_flex">
                <div class="sort_show drag_btn">
                  <Svg name="hamburger"></Svg>
                </div>
                <div class="select_box sort_show w_rwd_100 fs_rwd_1">
                  <label class="select_main">
                    <select required v-model="node.item1" id="flowRole">
                      <option value="" disabled>請選擇</option>
                      <template
                        v-for="(data, id) in storeDropdowns
                          .resultDropdownFlowRole.infos"
                        :key="id"
                      >
                        <option :value="data.value">{{ data.text }}</option>
                      </template>
                    </select>
                    <b class="title">簽核角色</b>
                    <Svg name="arrow_b"></Svg>
                  </label>
                </div>
                <div class="text_box">
                  <label class="text_main">
                    <input
                      type="text"
                      required
                      v-model="remarkValue"
                      disabled
                    />
                    <b class="title">條件類型</b>
                  </label>
                </div>
                <template
                  v-if="
                    isAccount?.workflowType !== '09' &&
                    isAccount?.workflowType !== '10'
                  "
                >
                  <div class="select_box">
                    <label
                      class="select_main"
                      @change="item3Change($event, node)"
                    >
                      <select required v-model="node.item3">
                        <option :value="null" selected>無</option>
                        <option :value="'>'">大於等於</option>
                        <option :value="'<'">小於等於</option>
                      </select>
                      <b class="title">條件</b>
                      <Svg name="arrow_b"></Svg>
                    </label>
                  </div>
                  <div class="text_box">
                    <label class="text_main">
                      <input
                        type="number"
                        required
                        v-model="node.item4"
                        :disabled="!node.item3"
                      />
                      <b class="title">數值</b>
                    </label>
                  </div>
                </template>
              </div>
              <a
                href="javascript:;"
                class="remove"
                @click="removeData(node.item2)"
                ><Svg name="remove"></Svg>
              </a>
            </div>
          </template>
        </Draggable>
      </FlyBox>
      <a
        href="javascript:;"
        class="c_main linkuse d_inline_flex"
        @click="addData"
        >+ 新增簽核角色</a
      >
      <a href="javascript:;" class="fly_sort" @click="flyBoxSwitch = true"
        ><Svg name="sort"></Svg
      ></a>
    </div>
    <div class="btn_box three jcc edit_margin">
      <a
        href="javascript:;"
        class="btn yellow img_w16 l_size"
        @click="saveData"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </a>
      <a href="javascript:;" class="btn gray l_size" @click="resetData">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </a>
      <router-link to="/WorkflowList" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import FlyBox from "@/components/FlyBox.vue";
import LightBox from "@/components/LightBox.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreWorkflowRole } from "@/store/workflowRole";
import { useStoreWorkflow } from "@/store/workflow";
import { BaseTree, Draggable } from "@he-tree/vue";
import "@he-tree/vue/style/default.css";
import { resetEvent } from "@/assets/js/common";

export default {
  components: { UserInformation, Svg, FlyBox, LightBox, Draggable },
  props: { title: String },
  setup() {
    const storeDropdowns = useStoreDropdowns();
    const storeWorkflowRole = useStoreWorkflowRole();
    const route = useRoute();
    const router = useRouter();
    const enforceRender = ref(0);
    let showFly = ref(false);
    let companyDropdownValue = ref(0);
    let workflowDropdownValue = ref(0);
    let flyBoxSwitch = ref(false);
    let remarkValue = ref("");
    let lightBoxSwitch = ref(false);
    let errorValue = ref("");
    const dropdownWorkflowData = ref([]);
    const dataRender = ref(true);
    const remindLightBoxSwitch = ref(false);
    const isAccount = computed(() =>
      dropdownWorkflowData.value.find(
        (item) =>
          parseInt(item.workflowId) === parseInt(workflowDropdownValue.value)
      )
    );

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = ["WorkflowList", "WorkflowEdit"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("workflow");
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      storeDropdowns.dropdownWorkflowSystemParam.companyId =
        route.params.company;

      await Promise.all([
        storeDropdowns.actionGetDropdownCompanyAsync(),
        storeDropdowns.actionGetDropdownFlowRoleAsync(),
        storeDropdowns.actionGetDropdownWorkflowSystemAsync(),
      ]);

      dropdownWorkflowData.value =
        storeDropdowns.resultDropdownWorkflowSystem.infos;
      storeWorkflowRole.getWorkflowRoleParam.isPage = false;

      await storeWorkflowRole.actionGetWorkflowRoleAsync();
      companyDropdownValue.value =
        storeWorkflowRole.getWorkflowRoleParam.companyId;
      workflowDropdownValue.value =
        storeWorkflowRole.getWorkflowRoleParam.workflowId;
      storeDropdowns.resultDropdownWorkflowSystem.infos.forEach((e) => {
        if (e.workflowId === storeWorkflowRole.getWorkflowRoleParam.workflowId)
          return (remarkValue.value = `申請${e.workflowTypeName}`);
      });
      storeWorkflowRole.putWorkflowRoleParam.companyId =
        storeWorkflowRole.getWorkflowRoleParam.companyId;
      storeWorkflowRole.putWorkflowRoleParam.workflowId =
        storeWorkflowRole.getWorkflowRoleParam.workflowId;
      dataRender.value = false;
      document.querySelector("body").classList.remove("loading");
    });

    const saveData = async () => {
      let flowRole = [];
      storeWorkflowRole.putWorkflowRoleParam.flowRoleItems.forEach((e) => {
        if (!e.item1) {
          errorValue.value = "請確認資料是否完整";
          lightBoxSwitch.value = true;
        } else if (e.item3 !== null && !e.item4) {
          errorValue.value = "請確認資料是否完整";
          lightBoxSwitch.value = true;
        } else if (flowRole.indexOf(e.item1) !== -1) {
          errorValue.value = "簽核角色重複";
          lightBoxSwitch.value = true;
        }
        flowRole.push(e.item1);
      });

      if (!lightBoxSwitch.value) {
        document.querySelector("body").classList.add("loading");
        await storeWorkflowRole.actionPutWorkflowRoleAsync();
        document.querySelector("body").classList.remove("loading");
        if (storeWorkflowRole.resultErrorMessage !== "") {
          errorValue.value = storeWorkflowRole.resultErrorMessage;
          lightBoxSwitch.value = true;
        } else {
          router.push("/WorkflowList");
        }
      }
    };

    const item3Change = (e, node) => {
      if (e.target.value === "無") {
        node.item4 = null;
      }
    };

    const removeData = (id) => {
      storeWorkflowRole.putWorkflowRoleParam.flowRoleItems =
        storeWorkflowRole.putWorkflowRoleParam.flowRoleItems.filter(
          (e) => e.item2 !== id
        );
      enforceRender.value++;
    };

    const resetData = async () => {
      document.querySelector("body").classList.add("loading");
      await storeWorkflowRole.actionGetWorkflowRoleAsync();
      enforceRender.value++;
      document.querySelector("body").classList.remove("loading");
    };

    const addData = async () => {
      storeWorkflowRole.actionAddWorkflowRole();
      enforceRender.value++;
    };

    const sort = () => {
      for (let i in storeWorkflowRole.putWorkflowRoleParam.flowRoleItems) {
        storeWorkflowRole.putWorkflowRoleParam.flowRoleItems[i].item2 =
          parseInt(i) + 1;
      }
    };

    return {
      storeDropdowns,
      storeWorkflowRole,
      companyDropdownValue,
      workflowDropdownValue,
      flyBoxSwitch,
      remarkValue,
      showFly,
      lightBoxSwitch,
      errorValue,
      enforceRender,
      dropdownWorkflowData,
      dataRender,
      remindLightBoxSwitch,
      isAccount,
      saveData,
      removeData,
      item3Change,
      resetData,
      addData,
      sort,
    };
  },
};
</script>
