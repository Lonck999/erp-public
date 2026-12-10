<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox
      :lightBoxSwitch="lightBoxSwitch"
      :small="!viewFlowRoleList"
      :showCloseBtn="viewFlowRoleList"
      @closeLightBox="lightBoxSwitch = false"
    >
      <template v-if="viewFlowRoleList">
        <p class="light_box_title">{{ outPutFlowRoleName }}名單</p>
        <div class="table_box inJump nomargin">
          <table>
            <thead>
              <tr>
                <th>
                  <span>公司名稱</span>
                </th>
                <th>
                  <span>部門名稱</span>
                </th>
                <th>
                  <span>員工姓名</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, id) in storeEmployee.resultEmployeeFlowRoles
                  .infos"
                :key="id"
              >
                <td data-name="公司名稱">{{ item.companyName }}</td>
                <td data-name="部門名稱">{{ item.departmentName }}</td>
                <td data-name="員工姓名" class="keep">
                  {{ item.employeeName }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
      <template v-else>
        <div class="light_remind_text">
          <div class="remind_img">
            <img src="@/assets/img/clock/error.svg" class="bg" />
            <img src="@/assets/img/clock/error_in.svg" class="mark" />
          </div>
          是否要刪除資料?
        </div>
        <div class="btn_box jcc">
          <button class="btn yellow l_size" @click="closeLightBox(true)">
            是
          </button>
          <button class="btn gray l_size" @click="closeLightBox(false)">
            否
          </button>
        </div>
      </template>
    </LightBox>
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
    <div class="tool_box">
      <div class="btn_box listUse">
        <a
          href="javascript:;"
          v-if="routeLimit.isUpdate"
          class="btn yellow use_svg"
          @click="routerEvent('add')"
        >
          <Svg name="plus"></Svg>
          新增
        </a>
      </div>
    </div>

    <div
      class="table_box"
      :class="{ noDataTable: store.resultFlowRole.infos?.length == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort w_200">
              <span>
                簽核角色
                <SortBtn
                  :situation="
                    store.flowRoleParam.isDesc === false
                      ? '02'
                      : store.flowRoleParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'flowRoleName'"
                  :apiSortName="store.flowRoleParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                是否判斷部門
                <SortBtn
                  :situation="
                    store.flowRoleParam.isDesc === false
                      ? '02'
                      : store.flowRoleParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'isSupervisor'"
                  :apiSortName="store.flowRoleParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th>
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(data, index) in store.resultFlowRole.infos" :key="index">
            <td data-name="簽核角色" class="keep">{{ data.flowRoleName }}</td>
            <td data-name="是否判斷部門">
              {{ data.isSupervisor ? "是" : "否" }}
            </td>
            <td class="from_tools" :class="`c${amount_list[index]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <a
                  v-if="routeLimit.isUpdate"
                  href="javascript:;"
                  class="td_brown"
                  @click="routerEvent('Edit', data.flowRoleId)"
                >
                  <Svg name="edit"></Svg>
                  編輯
                </a>
                <a
                  href="javascript:;"
                  class="td_green"
                  @click="viewList(data.flowRoleId, data.flowRoleName)"
                >
                  <Svg name="detail"></Svg>
                  名單
                </a>
                <a
                  v-if="routeLimit.isDelete"
                  href="javascript:;"
                  class="td_red"
                  @click="delLightBox(index)"
                >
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
      v-if="store.resultFlowRole.infos?.length === 0"
      class="noDataText"
    ></div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, computed } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreFlowRole } from "@/store/flowRole";
import { useStoreEmployee } from "@/store/employee";
import { routeInfo, resetEvent } from "@/assets/js/common";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import SortBtn from "@/components/SortBtn.vue";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, Svg, LightBox, SortBtn },
  setup() {
    // route limit
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "FlowRoleList")
    );

    const store = useStoreFlowRole();
    const storeDropdowns = useStoreDropdowns();
    const storeEmployee = useStoreEmployee();
    const outPutFlowRoleName = ref("");
    const remindLightBoxSwitch = ref(false);
    const router = useRouter();
    let flowRoleIdValue = ref(0);
    let erpUserInfo = null;

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));

      await store.actionGetFlowRoleAsync();
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    });

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = ["FlowRoleList", "FlowRoleEdit", "FlowRoleAdd"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("flowRole");
      }
    });

    const delData = async (e) => {
      document.querySelector("body").classList.add("loading");
      store.getPutFlowDataDataBox.flowRoles = store.resultFlowRole.infos;
      store.getPutFlowDataDataBox.flowRoles.splice(e, 1);
      store.getPutFlowDataDataBox.companyId = erpUserInfo.companyId;
      await store.actionPutFlowRoleAsync();
      document.querySelector("body").classList.remove("loading");
      if (store.resultErrorMessage !== "") remindLightBoxSwitch.value = true;
      countFreeAmount(free_amount.value, amount_list.value);
    };

    // ======== LightBox相關 ========
    let lightBoxSwitch = ref(false); // LightBox元件的開關
    let delIndex;
    let viewFlowRoleList = ref(false);

    const delLightBox = (index) => {
      viewFlowRoleList.value = false;
      lightBoxSwitch.value = true;
      delIndex = index;
    };

    const closeLightBox = (e) => {
      if (e === true) delData(delIndex);
      lightBoxSwitch.value = false;
    };

    const viewList = async (e, n) => {
      document.querySelector("body").classList.add("loading");
      outPutFlowRoleName.value = n;
      storeEmployee.employeeFlowRolesParam.flowRoleId = e;
      await storeEmployee.actionGetEmployeeFlowRolesAsync();
      lightBoxSwitch.value = true;
      viewFlowRoleList.value = true;
      document.querySelector("body").classList.remove("loading");
    };

    const routerEvent = (to, id) => {
      if (to === "add") {
        router.push({
          name: "FlowRoleAdd",
          params: {
            company: erpUserInfo.companyId,
          },
        });
      } else {
        router.push({
          name: "FlowRoleEdit",
          params: {
            company: erpUserInfo.companyId,
            flowRoleId: id,
          },
        });
      }
    };

    // 動態 c${ 1 ~ 4 } class 加入
    const free_amount = ref();
    const amount_list = ref([]);
    function countFreeAmount(refBind, list) {
      refBind?.map((item) => list.push(item.children.length));
    }

    // sort -------
    const sortEvent = async (sortName) => {
      document.querySelector("body").classList.add("loading");
      if (store.flowRoleParam.orderBy === sortName) {
        if (store.flowRoleParam.isDesc) {
          store.flowRoleParam.isDesc = false;
          store.flowRoleParam.orderBy = "";
        } else {
          store.flowRoleParam.isDesc = true;
        }
      } else {
        store.flowRoleParam.orderBy = sortName;
        store.flowRoleParam.isDesc = false;
      }
      await store.actionGetFlowRoleAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };
    return {
      store,
      storeDropdowns,
      lightBoxSwitch,
      viewFlowRoleList,
      routeLimit,
      erpUserInfo,
      storeEmployee,
      outPutFlowRoleName,
      remindLightBoxSwitch,
      flowRoleIdValue,
      router,
      free_amount,
      amount_list,
      delData,
      delLightBox,
      closeLightBox,
      viewList,
      routerEvent,
      sortEvent,
    };
  },
};
</script>
