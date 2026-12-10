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
        <button class="btn yellow l_size">是</button>
        <button class="btn gray l_size" @click="lightBoxSwitch = false">
          否
        </button>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <router-link
          v-if="routerLink.switch"
          :to="{ name: routerLink.permission ? 'CompanyList' : 'Index' }"
          class="btn deep l_size long_size"
        >
          {{ routerLink.permission ? "前往公司資訊管理" : "返回首頁" }}
        </router-link>
        <a
          v-else
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <p class="out_title">{{ title }}</p>
    <div class="tool_box many_box">
      <div class="search_box">
        <div class="select_box l_size">
          <label class="select_main">
            <select
              required
              v-model="store.getCompanyLeaveParam.companyId"
              @change="search('company')"
            >
              <!-- <option value="" disabled>公司名稱</option> -->
              <template v-for="(data, id) in companyList" :key="id">
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div class="select_box l_size mobile_50">
          <label class="select_main">
            <select
              required
              v-model="store.getCompanyLeaveParam.companyLeaveId"
              @change="search()"
            >
              <!-- <option value="" disabled>假別名稱</option> -->
              <option :value="null">全部</option>
              <template
                v-for="(data, id) in companyLeaveDropdownsData"
                :key="id"
              >
                <option :value="data.companyLeaveId">
                  {{ data.leaveName }}
                </option>
              </template>
            </select>
            <b class="title">假別名稱</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <div class="select_box l_size mobile_50">
          <label class="select_main">
            <select
              required
              v-model="store.getCompanyLeaveParam.leaveSalaryMethod"
              @change="search()"
            >
              <!-- <option value="" disabled>給薪方式</option> -->
              <option :value="null">全部</option>
              <template
                v-for="(
                  data, id
                ) in storeDropdowns.resultDropdownLeaveSalaryMethod"
                :key="id"
              >
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">給薪方式 </b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
        <!-- <div class="text_box">
          <label class="text_main">
            <input type="text" required />
            <b class="title">請輸入關鍵字</b>
          </label>
        </div> -->
        <!-- <a href="javascript:;" class="btn search" @click="search">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a> -->
      </div>
      <div v-if="routeLimit.isCreate" class="btn_box listUse">
        <router-link
          :to="{
            name: 'LeaveAdd',
            params: {
              companyId: store.getCompanyLeaveParam.companyId ?? 0,
              companyLeaveId: 0,
              companyLeaveHistoryId: 0,
            },
          }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
      </div>
    </div>

    <div
      class="table_box"
      :class="{ noDataTable: store.resultCompanyLeave.infos == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th>
              <span>公司名稱</span>
            </th>
            <th class="sort w_150">
              <span>
                假別名稱
                <SortBtn
                  :situation="
                    store.getCompanyLeaveParam.isDesc === false
                      ? '02'
                      : store.getCompanyLeaveParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'leaveName'"
                  :apiSortName="store.getCompanyLeaveParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                給薪方式
                <SortBtn
                  :situation="
                    store.getCompanyLeaveParam.isDesc === false
                      ? '02'
                      : store.getCompanyLeaveParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'leaveSalaryMethodName'"
                  :apiSortName="store.getCompanyLeaveParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_80">
              <span>
                狀態
                <SortBtn
                  :situation="
                    store.getCompanyLeaveParam.isDesc === false
                      ? '02'
                      : store.getCompanyLeaveParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'status'"
                  :apiSortName="store.getCompanyLeaveParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, id) in store.resultCompanyLeave.infos"
            :key="id"
            :data-id="item.companyLeaveId"
            :data-hisId="item.companyLeaveHistoryId"
          >
            <td data-name="公司名稱" class="keep">
              {{ item.companyName }}
            </td>
            <td data-name="假別名稱">{{ item.leaveName }}</td>
            <td data-name="給薪方式">{{ item.leaveSalaryMethodName }}</td>
            <td data-name="狀態">
              <label class="switch_type">
                <input
                  type="checkbox"
                  v-model="item.status"
                  @change="deleteData(item.companyLeaveId, id)"
                />
                <b><span></span></b>
              </label>
            </td>
            <td class="from_tools" :class="`c${amount_list[id]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  v-if="routeLimit.isRead"
                  :to="{
                    name: 'LeaveView',
                    params: {
                      companyId: item.companyId,
                      companyLeaveId: item.companyLeaveId,
                      companyLeaveHistoryId: 0,
                    },
                  }"
                  class="td_green"
                >
                  <Svg name="detail"></Svg>
                  檢視
                </router-link>
                <router-link
                  v-if="
                    routeLimit.isUpdate &&
                    dayjs().isBefore(`${item.effectDate}`)
                  "
                  :to="{
                    name: 'LeaveEdit',
                    params: {
                      companyId: item.companyId,
                      companyLeaveId: item.companyLeaveId,
                      companyLeaveHistoryId: 0,
                    },
                  }"
                  class="td_brown"
                >
                  <Svg name="edit"></Svg>
                  編輯
                </router-link>
                <router-link
                  v-if="routeLimit.isRead"
                  :to="{
                    name: 'LeaveHistory',
                    params: {
                      companyId: item.companyId,
                      companyLeaveId: item.companyLeaveId,
                      companyLeaveHistoryId: item.companyLeaveHistoryId,
                    },
                  }"
                  class="td_red"
                >
                  <Svg name="calendar"></Svg>
                  歷程
                </router-link>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="store.resultCompanyLeave.infos == 0" class="noDataText"></div>
    <Pagination
      v-if="store.resultCompanyLeave.totalCount > 0"
      :currentPage="store.getCompanyLeaveParam.currentPage"
      :pageSize="store.getCompanyLeaveParam.pageSize"
      :totalCount="store.resultCompanyLeave.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import Pagination from "@/components/Pagination.vue";
import LightBox from "@/components/LightBox.vue";
import { useStoreCompanyLeave } from "@/store/companyLeave";
import { useStoreDropdowns } from "@/store/dropdowns";
import { routeInfo, resetEvent } from "@/assets/js/common";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import dayjs from "dayjs";
import SortBtn from "@/components/SortBtn.vue";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, Svg, Pagination, LightBox, SortBtn },
  setup() {
    let lightBoxSwitch = ref(false);
    let companyList = ref(null);
    let erpUserInfo = null;
    const store = useStoreCompanyLeave();
    const storeDropdowns = useStoreDropdowns();
    const companyLeaveDropdownsData = ref([]);
    const remindLightBoxSwitch = ref(false);
    const companyLeaveData = ref([]);
    const routerLink = ref({ switch: false, permission: false });
    const router = useRouter();

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = [
        "LeaveList",
        "LeaveView",
        "LeaveHistory",
        "LeaveEdit",
        "LeaveAdd",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("leave");
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
      await storeDropdowns.actionGetDropdownCompanyAsync();
      if (storeDropdowns.resultDropdownCompany?.infos?.length === 0) {
        routerLink.value.switch = true;
        routerLink.value.permission = routeInfo.value.find(
          (item) => item.menuName === "CompanyList"
        )?.isCreate;
        remindLightBoxSwitch.value = true;
        store.resultErrorMessage = "查無公司資料，請先新增";
        document.querySelector("body").classList.remove("loading");
        return;
      }
      companyList.value = storeDropdowns.resultDropdownCompany.infos;

      if (store.getCompanyLeaveDropdownParam.companyId === null) {
        store.getCompanyLeaveDropdownParam.companyId = erpUserInfo.companyId;
      }

      await Promise.all([
        store.actionGetCompanyLeaveDropdownAsync(),
        storeDropdowns.actionGetDropdownLeaveSalaryMethodAsync(),
      ]);
      companyLeaveDropdownsData.value = store.resultCompanyLeaveDropdown.infos;

      if (store.getCompanyLeaveParam.companyId === null) {
        store.getCompanyLeaveParam.companyId = erpUserInfo.companyId;
      }

      await store.actionGetCompanyLeaveAsync();
      companyLeaveData.value = store.resultCompanyLeave.infos;

      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    });

    const pageChange = async (goToPage) => {
      document.querySelector("body").classList.add("loading");
      store.getCompanyLeaveParam.currentPage = goToPage;
      await store.actionGetCompanyLeaveAsync();
      companyLeaveData.value = store.resultCompanyLeave.infos;
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    const pageSizeChange = async (pageSize) => {
      document.querySelector("body").classList.add("loading");
      store.getCompanyLeaveParam.pageSize = pageSize;
      store.getCompanyLeaveParam.currentPage = 1;
      await store.actionGetCompanyLeaveAsync();
      companyLeaveData.value = store.resultCompanyLeave.infos;
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    const search = async (situation) => {
      document.querySelector("body").classList.add("loading");
      if (situation === "company") {
        store.getCompanyLeaveDropdownParam.companyId =
          store.getCompanyLeaveParam.companyId;
        await store.actionGetCompanyLeaveDropdownAsync();
        companyLeaveDropdownsData.value =
          store.resultCompanyLeaveDropdown.infos;
        store.getCompanyLeaveParam.companyLeaveId = null;
      }

      store.getCompanyLeaveParam.currentPage = 1;
      await store.actionGetCompanyLeaveAsync();
      companyLeaveData.value = store.resultCompanyLeave.infos;
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    // route limit
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "LeaveList")
    );

    // 動態 c${ 1 ~ 4 } class 加入
    const free_amount = ref();
    const amount_list = ref([]);
    function countFreeAmount(refBind, list) {
      refBind?.map((item) => list.push(item.children.length));
    }

    const deleteData = async (id, index) => {
      document.querySelector("body").classList.add("loading");
      store.deleteCompanyLeaveParam = id;
      await store.actionDeleteCompanyLeaveAsync();
      document.querySelector("body").classList.remove("loading");

      if (store.resultErrorMessage !== "") {
        store.resultCompanyLeave.infos[index].status = true;
        remindLightBoxSwitch.value = true;
      }
    };

    // sort -------
    const sortEvent = async (sortName) => {
      document.querySelector("body").classList.add("loading");
      if (store.getCompanyLeaveParam.orderBy === sortName) {
        if (store.getCompanyLeaveParam.isDesc) {
          store.getCompanyLeaveParam.isDesc = false;
          store.getCompanyLeaveParam.orderBy = "";
        } else {
          store.getCompanyLeaveParam.isDesc = true;
        }
      } else {
        store.getCompanyLeaveParam.orderBy = sortName;
        store.getCompanyLeaveParam.isDesc = false;
      }
      await store.actionGetCompanyLeaveAsync();
      amount_list.value = [];
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    return {
      lightBoxSwitch,
      store,
      storeDropdowns,
      companyList,
      routeLimit,
      free_amount,
      amount_list,
      companyLeaveDropdownsData,
      remindLightBoxSwitch,
      routerLink,
      companyLeaveData,
      deleteData,
      pageChange,
      pageSizeChange,
      search,
      dayjs,
      sortEvent,
      SortBtn,
    };
  },
};
</script>
