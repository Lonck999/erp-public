<template>
  <div class="content_box">
    <UserInformation />
    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要刪除資料?
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="removeData">是</button>
        <button class="btn gray l_size" @click="lightBoxSwitch = false">
          否
        </button>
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
        <template v-if="routerLink">
          <router-link
            v-if="routerLink.switch && routerLink.permission"
            :to="{ name: routerLink.permission ? 'CompanyList' : 'Index' }"
            class="btn deep l_size long_size"
          >
            {{ routerLink.permission ? "前往公司資訊管理" : "返回首頁" }}
          </router-link>
          <router-link
            v-if="routerLink.flowWorkPermission"
            :to="{ name: 'FlowRoleList' }"
            class="btn deep l_size long_size"
          >
            前往簽核類別管理
          </router-link>
        </template>
        <template v-else>
          <a
            href="javascript:;"
            class="btn deep l_size long_size"
            @click="remindLightBoxSwitch = false"
          >
            關閉
          </a>
        </template>
      </div>
    </LightBox>
    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="search_box">
        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="companyDropdownValue"
              @change="callApiData(false)"
            >
              <!-- <option value="" disabled selected>公司名稱</option> -->
              <template
                v-for="(data, id) in storeDropdowns.resultDropdownCompany.infos"
                :key="id"
              >
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div class="select_box m_rwd_0 mobile_50">
          <label class="select_main">
            <select
              required
              v-model="workflowDropdownValue"
              @change="callApiData"
            >
              <option value="null" disabled v-if="!showWorkflow">無</option>
              <template v-for="(data, id) in dropdownWorkflowData" :key="id">
                <option :value="data.workflowId" v-if="data.isNeed">
                  {{ data.workflowTypeName }}
                </option>
              </template>
            </select>
            <b class="title">簽核類別</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <!-- <a href="javascript:;" class="btn search m_rwd_0" @click="changeKeyword">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a> -->
      </div>
      <div class="btn_box listUse" v-if="showWorkflow">
        <router-link
          v-if="routeLimit.isUpdate"
          :to="{
            name: 'WorkflowEdit',
            params: {
              company: companyDropdownValue,
              workflow: workflowDropdownValue ?? 0,
            },
          }"
          class="btn yellow use_svg"
        >
          <Svg name="edit"></Svg>
          編輯
        </router-link>
      </div>
    </div>
    <div
      class="table_box"
      :class="{
        noDataTable: storeWorkflowRole.resultWorkflowRole.infos?.length == 0,
      }"
    >
      <table>
        <thead>
          <tr>
            <th class="w_100 tc">
              <span>簽核排序</span>
            </th>
            <th class="w_200">
              <span>簽核角色</span>
            </th>
            <th>
              <span>條件</span>
            </th>
            <th>
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(data, id) in storeWorkflowRole.resultWorkflowRole.infos"
            :key="id"
          >
            <td data-name="簽核排序" class="tc">{{ data.sort }}</td>
            <td data-name="簽核角色" class="keep">{{ data.flowRoleName }}</td>
            <td class="none_title">
              <template v-if="data.condition && data.conditionQuantity">
                申請 {{ data.condition }}
                {{ data.conditionQuantity }}
              </template>
              <template v-else> 無 </template>
            </td>
            <td class="from_tools" :class="`c${amount_list[id]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <a href="javascript:;" class="td_red" @click="openLightBox(id)">
                  <Svg name="remove"></Svg>
                  刪除
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div
      v-if="
        storeWorkflowRole.resultWorkflowRole.infos?.length == 0 || !showWorkflow
      "
      class="noDataText"
    ></div>
    <Pagination
      v-if="storeWorkflowRole.resultWorkflowRole.totalCount > 0"
      :currentPage="storeWorkflowRole.getWorkflowRoleParam.currentPage"
      :pageSize="storeWorkflowRole.getWorkflowRoleParam.pageSize"
      :totalCount="storeWorkflowRole.resultWorkflowRole.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>

<script>
import { ref, onMounted, computed, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import Pagination from "@/components/Pagination.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreWorkflow } from "@/store/workflow";
import { useStoreWorkflowRole } from "@/store/workflowRole";
import LightBox from "@/components/LightBox.vue";
import { routeInfo, resetEvent } from "@/assets/js/common";
import { useRouter, onBeforeRouteLeave } from "vue-router";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, Svg, Pagination, LightBox },
  setup() {
    // route limit
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "WorkflowList")
    );
    const storeWorkflow = useStoreWorkflow();
    const storeDropdowns = useStoreDropdowns();
    const storeWorkflowRole = useStoreWorkflowRole();
    const dropdownWorkflowData = ref([]);
    const remindLightBoxSwitch = ref(false);
    const routerLink = ref({
      switch: false,
      permission: false,
      flowWorkPermission: false,
    });
    const router = useRouter();
    const showWorkflow = computed(() =>
      dropdownWorkflowData.value.find((item) => item.isNeed)
    );

    let companyData = null;
    let companyDropdownValue = ref(0);
    let workflowDropdownValue = ref(null);
    let lightBoxSwitch = ref(false);
    let removeDataId = null;
    let isFirst = true;

    const callApiData = async (skip) => {
      document.querySelector("body").classList.add("loading");
      if (skip === false) showWorkflow?.value?.workflowId ?? null;

      storeDropdowns.dropdownWorkflowSystemParam.companyId =
        companyDropdownValue.value;
      await storeDropdowns.actionGetDropdownWorkflowSystemAsync();

      dropdownWorkflowData.value =
        storeDropdowns.resultDropdownWorkflowSystem.infos;
      workflowDropdownValue.value =
        workflowDropdownValue.value === null
          ? storeDropdowns.resultDropdownWorkflowSystem.infos[0].workflowId ??
            null
          : workflowDropdownValue.value;
      storeWorkflowRole.getWorkflowRoleParam.companyId =
        companyDropdownValue.value;
      if (workflowDropdownValue.value === 0) {
        storeWorkflow.postWorkflowParam.companyId = companyDropdownValue.value;
        for (let i in storeWorkflow.resultWorkflow.infos) {
          storeWorkflow.postWorkflowParam.workflowType =
            storeWorkflow.resultWorkflow.infos[i].workflowType;
          await storeWorkflow.actionPostWorkflowAsync();
        }
        return await callApiData(true);
      }

      if (showWorkflow.value) {
        if (
          isFirst &&
          storeWorkflowRole.getWorkflowRoleParam.workflowId === null
        ) {
          workflowDropdownValue.value = showWorkflow.value.workflowId;
          isFirst = false;
        }
        storeWorkflowRole.getWorkflowRoleParam.currentPage = 1;
        storeWorkflowRole.getWorkflowRoleParam.workflowId =
          workflowDropdownValue.value;
        await storeWorkflowRole.actionGetWorkflowRoleAsync();
      }
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    // 動態 c${ 1 ~ 4 } class 加入
    const free_amount = ref();
    const amount_list = ref([]);
    function countFreeAmount(refBind, list) {
      refBind?.map((item) => list.push(item.children.length));
    }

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
      companyData = JSON.parse(localStorage.getItem("erpUserInfo"));

      await storeDropdowns.actionGetDropdownCompanyAsync();
      if (storeDropdowns.resultDropdownCompany?.infos?.length === 0) {
        routerLink.value.switch = true;
        routerLink.value.permission = routeInfo.value.find(
          (item) => item.menuName === "CompanyList"
        )?.isCreate;
        remindLightBoxSwitch.value = true;
        storeWorkflowRole.resultErrorMessage = "查無公司資料，請先新增";
        document.querySelector("body").classList.remove("loading");
        return;
      }
      companyDropdownValue.value = companyData.companyId;

      if (storeWorkflowRole.getWorkflowRoleParam.companyId !== null) {
        companyDropdownValue.value =
          storeWorkflowRole.getWorkflowRoleParam.companyId;
      }

      if (storeWorkflowRole.getWorkflowRoleParam.workflowId !== null) {
        workflowDropdownValue.value =
          storeWorkflowRole.getWorkflowRoleParam.workflowId;
      }

      await callApiData(true);
      document.querySelector("body").classList.remove("loading");
    });

    const pageChange = async (goToPage) => {
      document.querySelector("body").classList.add("loading");
      storeWorkflowRole.getWorkflowRoleParam.currentPage = goToPage;
      await storeWorkflowRole.actionGetWorkflowRoleAsync();
      document.querySelector("body").classList.remove("loading");
    };

    const pageSizeChange = async (pageSize) => {
      document.querySelector("body").classList.add("loading");
      storeWorkflowRole.getWorkflowRoleParam.pageSize = pageSize;
      storeWorkflowRole.getWorkflowRoleParam.currentPage = 1;
      await storeWorkflowRole.actionGetWorkflowRoleAsync();
      document.querySelector("body").classList.remove("loading");
    };

    const openLightBox = (id) => {
      lightBoxSwitch.value = true;
      removeDataId = id;
    };

    const removeData = async () => {
      document.querySelector("body").classList.add("loading");
      storeWorkflowRole.putWorkflowRoleParam.companyId = parseInt(
        companyDropdownValue.value
      );
      storeWorkflowRole.putWorkflowRoleParam.workflowId = parseInt(
        workflowDropdownValue.value
      );
      storeWorkflowRole.resultWorkflowRole.infos.splice(removeDataId, 1);
      storeWorkflowRole.actionChangeWorkflowRole();
      for (
        let i = 0;
        i < storeWorkflowRole.resultWorkflowRole.infos.length;
        i++
      ) {
        storeWorkflowRole.resultWorkflowRole.infos[i].sort = i + 1;
      }
      await storeWorkflowRole.actionPutWorkflowRoleAsync();
      document.querySelector("body").classList.remove("loading");
      lightBoxSwitch.value = false;
    };

    return {
      storeDropdowns,
      companyDropdownValue,
      storeWorkflowRole,
      workflowDropdownValue,
      lightBoxSwitch,
      routeLimit,
      dropdownWorkflowData,
      remindLightBoxSwitch,
      routerLink,
      showWorkflow,
      free_amount,
      amount_list,
      callApiData,
      pageChange,
      pageSizeChange,
      openLightBox,
      removeData,
      countFreeAmount,
    };
  },
};
</script>
